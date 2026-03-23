(function () {
  const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxJD1ZxUuZxnETH2fpwhzaTOK6tkHQEVPNWY4I2TzY-56BRhARopvgra5vH2TNAWiBc/exec";

  const STORAGE_KEYS = {
    projects: 'pm_projects_v5',
    tasks: 'pm_tasks',
    notes: 'pm_notes',
    folders: 'folders',
    settings: 'pm_app_settings_v2',
    poColumns: 'pm_po_columns_v2',
    homeReminders: 'pm_home_reminders_v2',
    homeLinks: 'pm_home_links_v2',
    homeGuidelines: 'pm_home_guidelines_v1'
  };

  const WATCHED_KEYS = new Set(Object.values(STORAGE_KEYS));

  let suppressSync = false;
  let syncTimer = null;
  let pollingTimer = null;
  let lastRevision = '';
  let booted = false;

  function safeParse(value, fallback) {
    try {
      const parsed = JSON.parse(value);
      return parsed ?? fallback;
    } catch {
      return fallback;
    }
  }

  function readLocalState() {
    return {
      projects: safeParse(localStorage.getItem(STORAGE_KEYS.projects), []),
      tasks: safeParse(localStorage.getItem(STORAGE_KEYS.tasks), []),
      notes: safeParse(localStorage.getItem(STORAGE_KEYS.notes), []),
      folders: safeParse(localStorage.getItem(STORAGE_KEYS.folders), []),
      settings: safeParse(localStorage.getItem(STORAGE_KEYS.settings), null),
      poColumns: safeParse(localStorage.getItem(STORAGE_KEYS.poColumns), []),
      homeReminders: safeParse(localStorage.getItem(STORAGE_KEYS.homeReminders), []),
      homeLinks: safeParse(localStorage.getItem(STORAGE_KEYS.homeLinks), []),
      homeGuidelines: safeParse(localStorage.getItem(STORAGE_KEYS.homeGuidelines), [])
    };
  }

  function writeLocalState(state) {
    suppressSync = true;
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(state.projects || []));
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(state.tasks || []));
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(state.notes || []));
      localStorage.setItem(STORAGE_KEYS.folders, JSON.stringify(state.folders || []));
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings || null));
      localStorage.setItem(STORAGE_KEYS.poColumns, JSON.stringify(state.poColumns || []));
      localStorage.setItem(STORAGE_KEYS.homeReminders, JSON.stringify(state.homeReminders || []));
      localStorage.setItem(STORAGE_KEYS.homeLinks, JSON.stringify(state.homeLinks || []));
      localStorage.setItem(STORAGE_KEYS.homeGuidelines, JSON.stringify(state.homeGuidelines || []));
    } finally {
      suppressSync = false;
    }

    document.dispatchEvent(new CustomEvent('pm:projects-changed'));
    document.dispatchEvent(new CustomEvent('pm:tasks-changed'));
    document.dispatchEvent(new CustomEvent('pm:settings-changed'));
  }

  function getCurrentUser() {
    try {
      if (typeof PMUser !== 'undefined' && typeof PMUser.getState === 'function') {
        const state = PMUser.getState();
        return {
          displayName: state?.displayName || 'Guest',
          userCode: state?.userCode || '',
          loggedIn: !!state?.loggedIn
        };
      }
    } catch (err) {}

    return {
      displayName: 'Guest',
      userCode: '',
      loggedIn: false
    };
  }

  function hasAnyLocalData() {
    const state = readLocalState();
    return (
      (Array.isArray(state.projects) && state.projects.length) ||
      (Array.isArray(state.tasks) && state.tasks.length) ||
      (Array.isArray(state.notes) && state.notes.length) ||
      (Array.isArray(state.folders) && state.folders.length) ||
      (state.settings && typeof state.settings === 'object') ||
      (Array.isArray(state.homeReminders) && state.homeReminders.length) ||
      (Array.isArray(state.homeLinks) && state.homeLinks.length) ||
      (Array.isArray(state.homeGuidelines) && state.homeGuidelines.length) ||
      (Array.isArray(state.poColumns) && state.poColumns.length)
    );
  }

  async function loadFromCloud() {
    const res = await fetch(`${WEB_APP_URL}?action=load`, {
      method: 'GET',
      cache: 'no-store'
    });

    const data = await res.json();
    if (!data?.ok) throw new Error(data?.error || 'Cloud load failed');

    lastRevision = data.revision || '';
    return data.state || {};
  }

  async function saveToCloud() {
    const payload = {
      action: 'saveAll',
      user: getCurrentUser(),
      state: readLocalState()
    };

    const res = await fetch(WEB_APP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify(payload)
    });

    const data = await res.json();
    if (!data?.ok) throw new Error(data?.error || 'Cloud save failed');

    lastRevision = data.revision || lastRevision;
    return data;
  }

  function queueSync() {
    if (suppressSync) return;

    clearTimeout(syncTimer);
    syncTimer = setTimeout(async () => {
      try {
        await saveToCloud();
        console.log('[PMCloud] synced');
      } catch (error) {
        console.error('[PMCloud] sync failed:', error);
      }
    }, 1200);
  }

  function patchLocalStorage() {
    const originalSetItem = localStorage.setItem.bind(localStorage);
    const originalRemoveItem = localStorage.removeItem.bind(localStorage);

    localStorage.setItem = function (key, value) {
      originalSetItem(key, value);
      if (WATCHED_KEYS.has(key)) queueSync();
    };

    localStorage.removeItem = function (key) {
      originalRemoveItem(key);
      if (WATCHED_KEYS.has(key)) queueSync();
    };
  }

  async function firstLoad() {
    const cloudState = await loadFromCloud();
    const cloudHasData = Object.values(cloudState || {}).some(v => {
      if (Array.isArray(v)) return v.length > 0;
      return !!v;
    });

    if (cloudHasData) {
      writeLocalState(cloudState);

      if (document.readyState === 'complete' || document.readyState === 'interactive') {
        const alreadyReloaded = sessionStorage.getItem('pm_cloud_boot_reloaded') === '1';
        if (!alreadyReloaded) {
          sessionStorage.setItem('pm_cloud_boot_reloaded', '1');
          location.reload();
          return;
        }
      }
    } else if (hasAnyLocalData()) {
      await saveToCloud();
    }
  }

  function startPolling() {
    clearInterval(pollingTimer);

    pollingTimer = setInterval(async () => {
      try {
        const data = await loadFromCloud();
        const newRevision = lastRevision;

        const seenRevision = sessionStorage.getItem('pm_cloud_seen_revision') || '';
        if (newRevision && seenRevision && newRevision !== seenRevision) {
          writeLocalState(data);
          location.reload();
          return;
        }

        if (newRevision) {
          sessionStorage.setItem('pm_cloud_seen_revision', newRevision);
        }
      } catch (error) {
        console.warn('[PMCloud] poll skipped:', error);
      }
    }, 15000);
  }

  async function boot() {
    if (booted) return;
    booted = true;

    patchLocalStorage();

    try {
      await firstLoad();
      if (lastRevision) {
        sessionStorage.setItem('pm_cloud_seen_revision', lastRevision);
      }
      startPolling();
      console.log('[PMCloud] ready');
    } catch (error) {
      console.error('[PMCloud] boot failed:', error);
    }
  }

  window.PMCloud = {
    boot,
    saveNow: saveToCloud,
    loadNow: loadFromCloud
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      boot();
    });
  } else {
    boot();
  }
})();
