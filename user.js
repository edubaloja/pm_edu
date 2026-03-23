/**
 * File: apps/user/user.js
 * Purpose: Handles simple code-based login for the top-right user menu.
 *
 * What this module does:
 * - Lets you manually define allowed users in this file.
 * - Logs a user in using only their user code.
 * - Removes the profile flow and keeps only Login / Logout behavior.
 * - Exposes PMUser globally so other modules can stamp records and activity logs.
 * - Applies guest mode restrictions when no user is logged in.
 * - Restores normal button colors and enabled state after login.
 */
(function () {
    const STORAGE_KEY = 'pm_active_user_v2';

    /**
     * Manually manage users here.
     * Add as many users as you want using this format:
     * { name: 'User Name', code: 'USERCODE' }
     */
    const USERS = [
        { name: 'Edu Baloja', code: 'EDU123' },
        { name: 'John Doe', code: 'JOHN456' },
        { name: 'Jane Smith', code: 'JANE789' }
    ];

    const GUEST_STATE = {
        displayName: 'Guest',
        userCode: '',
        loggedIn: false,
        updatedAt: new Date().toISOString()
    };

    function normalizeCode(value) {
        return String(value || '').trim();
    }

    function findUserByCode(code) {
        const normalized = normalizeCode(code);
        return USERS.find(user => normalizeCode(user.code) === normalized) || null;
    }

    function safeRead() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return { ...GUEST_STATE };

            const parsed = JSON.parse(raw) || {};
            if (!parsed.loggedIn) return { ...GUEST_STATE };

            const matchedUser = findUserByCode(parsed.userCode);
            if (!matchedUser) return { ...GUEST_STATE };

            return {
                displayName: matchedUser.name,
                userCode: matchedUser.code,
                loggedIn: true,
                updatedAt: parsed.updatedAt || new Date().toISOString()
            };
        } catch (error) {
            return { ...GUEST_STATE };
        }
    }

    function saveState(nextState) {
        const loggedIn = !!nextState?.loggedIn;
        const finalState = loggedIn
            ? {
                displayName: String(nextState?.displayName || '').trim() || 'Guest',
                userCode: normalizeCode(nextState?.userCode),
                loggedIn: true,
                updatedAt: new Date().toISOString()
            }
            : {
                ...GUEST_STATE,
                updatedAt: new Date().toISOString()
            };

        localStorage.setItem(STORAGE_KEY, JSON.stringify(finalState));

        if (typeof document !== 'undefined') {
            document.dispatchEvent(new CustomEvent('pm:user-changed', { detail: finalState }));
        }

        return finalState;
    }

    function getState() {
        return safeRead();
    }

    function getDisplayName() {
        const state = getState();
        return state.loggedIn ? state.displayName : 'Guest';
    }

    function getInitials() {
        const name = getDisplayName();
        const parts = String(name || 'Guest').trim().split(/\s+/).filter(Boolean);
        if (!parts.length) return 'GU';
        return parts.slice(0, 2).map(part => part.charAt(0).toUpperCase()).join('');
    }

    function stampNew(payload) {
        return {
            ...payload,
            createdBy: payload?.createdBy || getDisplayName(),
            updatedBy: getDisplayName()
        };
    }

    function stampUpdate(payload) {
        return {
            ...payload,
            updatedBy: getDisplayName()
        };
    }

    const CRUD_BUTTON_KEYWORDS = [
        'new',
        'add',
        'save',
        'delete',
        'edit',
        'upload',
        'import',
        'export',
        'apply',
        'manage column',
        'manual activity',
        'attachment',
        'notes',
        'history',
        'tracking',
        'address',
        'start timer',
        'stop timer'
    ];

    const ALWAYS_ALLOWED_IDS = new Set([
        'top-user-menu-btn',
        'top-user-auth-btn',
        'global-search-input',
        'global-search-clear-btn',
        'top-osla-btn',
        'top-alerts-btn',
        'top-close-osla-modal-btn',
        'top-close-alerts-modal-btn',
        'close-user-profile-modal-btn',
        'save-user-profile-btn',
        'logout-user-profile-btn'
    ]);

    function ensureGuestModeStyles() {
        if (document.getElementById('pm-guest-mode-styles')) return;

        const style = document.createElement('style');
        style.id = 'pm-guest-mode-styles';
        style.textContent = `
            body.pm-guest-mode .pm-guest-disabled {
                opacity: 0.5 !important;
                cursor: not-allowed !important;
                filter: grayscale(0.15) !important;
                box-shadow: none !important;
            }

            body.pm-guest-mode .pm-guest-readonly {
                background: #f5f5f5 !important;
                cursor: not-allowed !important;
            }

            body.pm-user-logged-in .pm-guest-disabled,
            body.pm-user-logged-in .pm-guest-readonly {
                opacity: 1 !important;
                filter: none !important;
                cursor: pointer !important;
            }

            body.pm-user-logged-in .btn-primary,
            body.pm-user-logged-in .btn-outline,
            body.pm-user-logged-in .btn-danger,
            body.pm-user-logged-in button {
                opacity: 1;
                filter: none;
            }

            body.pm-user-logged-in button:disabled.pm-guest-disabled {
                opacity: 1 !important;
                filter: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    function isAllowedElement(el) {
        if (!el) return false;
        if (ALWAYS_ALLOWED_IDS.has(el.id)) return true;
        if (el.closest('#top-user-dropdown, #user-profile-modal')) return true;
        if (el.closest('.nav-links, .sidebar') && el.classList.contains('nav-item')) return true;
        if (el.matches('.modal-close-btn, .btn-secondary')) return true;
        if ((el.id || '').startsWith('close-') || (el.id || '').includes('-close-')) return true;
        return false;
    }

    function shouldDisableButton(el) {
        if (!el || el.tagName !== 'BUTTON') return false;
        if (isAllowedElement(el)) return false;

        const idText = `${el.id || ''} ${el.getAttribute('title') || ''} ${el.textContent || ''} ${el.className || ''}`.toLowerCase();

        if (CRUD_BUTTON_KEYWORDS.some(keyword => idText.includes(keyword))) return true;
        if (el.dataset && Object.keys(el.dataset).length) return true;

        return false;
    }

    function shouldMakeReadonly(el) {
        if (!el || !['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) return false;
        if (isAllowedElement(el)) return false;
        if (el.closest('#user-profile-modal')) return false;
        if (el.id === 'global-search-input') return false;
        if (el.closest('.modal')) return true;

        const idText = `${el.id || ''} ${el.name || ''} ${el.className || ''} ${el.placeholder || ''}`.toLowerCase();
        if (idText.includes('search') || idText.includes('filter')) return false;

        return false;
    }

    function restoreGuestManagedElements() {
        document.querySelectorAll('.pm-guest-disabled').forEach(el => {
            el.classList.remove('pm-guest-disabled');

            if (el.dataset.pmGuestOriginalDisabled !== undefined) {
                el.disabled = el.dataset.pmGuestOriginalDisabled === 'true';
                delete el.dataset.pmGuestOriginalDisabled;
            } else {
                el.disabled = false;
            }
        });

        document.querySelectorAll('.pm-guest-readonly').forEach(el => {
            el.classList.remove('pm-guest-readonly');

            if (el.dataset.pmGuestOriginalReadonly !== undefined) {
                el.readOnly = el.dataset.pmGuestOriginalReadonly === 'true';
                delete el.dataset.pmGuestOriginalReadonly;
            } else {
                el.readOnly = false;
            }

            if (el.dataset.pmGuestOriginalDisabledField !== undefined) {
                el.disabled = el.dataset.pmGuestOriginalDisabledField === 'true';
                delete el.dataset.pmGuestOriginalDisabledField;
            } else {
                el.disabled = false;
            }
        });
    }

    function applyGuestRestrictions() {
        if (typeof document === 'undefined') return;

        ensureGuestModeStyles();

        const loggedIn = !!getState().loggedIn;

        document.body.classList.toggle('pm-guest-mode', !loggedIn);
        document.body.classList.toggle('pm-user-logged-in', loggedIn);

        restoreGuestManagedElements();

        if (loggedIn) return;

        document.querySelectorAll('button').forEach(el => {
            if (!shouldDisableButton(el)) return;

            el.dataset.pmGuestOriginalDisabled = String(!!el.disabled);
            el.disabled = true;
            el.classList.add('pm-guest-disabled');
        });

        document.querySelectorAll('input, select, textarea').forEach(el => {
            if (!shouldMakeReadonly(el)) return;

            el.dataset.pmGuestOriginalReadonly = String(!!el.readOnly);
            el.dataset.pmGuestOriginalDisabledField = String(!!el.disabled);

            if (el.tagName === 'SELECT') {
                el.disabled = true;
            } else {
                el.readOnly = true;
                el.disabled = false;
            }

            el.classList.add('pm-guest-readonly');
        });
    }

    window.PMUser = {
        storageKey: STORAGE_KEY,
        users: USERS,
        getState,
        saveState,
        getDisplayName,
        getInitials,
        isLoggedIn() {
            return !!getState().loggedIn;
        },
        stampNew,
        stampUpdate,
        applyGuestRestrictions,
        loginByCode(code) {
            const matchedUser = findUserByCode(code);
            if (!matchedUser) return { ok: false, message: 'Invalid user code.' };

            const nextState = saveState({
                displayName: matchedUser.name,
                userCode: matchedUser.code,
                loggedIn: true
            });

            return { ok: true, user: nextState };
        },
        logout() {
            return saveState({ loggedIn: false });
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        const triggerBtn = document.getElementById('top-user-menu-btn');
        const avatarLabel = document.getElementById('top-user-avatar-label');
        const dropdown = document.getElementById('top-user-dropdown');
        const profileMenuBtn = document.getElementById('top-user-profile-btn');
        const authMenuBtn = document.getElementById('top-user-auth-btn');

        const profileModal = document.getElementById('user-profile-modal');
        const closeProfileBtn = document.getElementById('close-user-profile-modal-btn');
        const profileNameInput = document.getElementById('user-profile-name-input');
        const profileEmailInput = document.getElementById('user-profile-email-input');
        const saveProfileBtn = document.getElementById('save-user-profile-btn');
        const logoutProfileBtn = document.getElementById('logout-user-profile-btn');
        const profileStateText = document.getElementById('user-profile-state-text');

        if (!triggerBtn || !dropdown || !profileModal) return;

        const profileNameLabel = profileNameInput?.closest('.form-group')?.querySelector('label');
        const emailGroup = profileEmailInput?.closest('.form-group');
        const modalTitle = profileModal.querySelector('.modal-header h3');

        if (profileMenuBtn) {
            profileMenuBtn.style.display = 'none';
            profileMenuBtn.setAttribute('aria-hidden', 'true');
            profileMenuBtn.disabled = true;
        }

        if (modalTitle) modalTitle.textContent = 'User Login';

        if (profileNameLabel) profileNameLabel.textContent = 'User Code';

        if (profileNameInput) {
            profileNameInput.type = 'password';
            profileNameInput.placeholder = 'Enter user code';
            profileNameInput.autocomplete = 'off';
        }

        if (emailGroup) emailGroup.style.display = 'none';
        if (saveProfileBtn) saveProfileBtn.textContent = 'Log In';

        function closeDropdown() {
            dropdown.classList.remove('is-open');
        }

        function openLoginModal() {
            if (profileNameInput) profileNameInput.value = '';

            if (profileStateText) {
                profileStateText.textContent = 'Enter your user code to log in.';
            }

            if (logoutProfileBtn) {
                logoutProfileBtn.style.display = 'none';
            }

            profileModal.classList.remove('hidden');
            setTimeout(() => profileNameInput?.focus(), 0);
        }

        function closeProfileModal() {
            profileModal.classList.add('hidden');
        }

        function syncUi() {
            const state = getState();

            if (avatarLabel) avatarLabel.textContent = getInitials();
            if (authMenuBtn) authMenuBtn.textContent = state.loggedIn ? 'Logout' : 'Log In';
            if (logoutProfileBtn) logoutProfileBtn.textContent = state.loggedIn ? 'Logout' : 'Log In';

            applyGuestRestrictions();
        }

        function loginFromModal() {
            const code = normalizeCode(profileNameInput?.value);
            const result = window.PMUser.loginByCode(code);

            if (!result.ok) {
                if (profileStateText) profileStateText.textContent = result.message;
                profileNameInput?.focus();
                profileNameInput?.select();
                return;
            }

            if (profileStateText) {
                profileStateText.textContent = `Logged in as ${result.user.displayName}.`;
            }

            syncUi();
            closeProfileModal();
            closeDropdown();

            setTimeout(() => {
                document.dispatchEvent(new CustomEvent('pm:viewchange'));
                applyGuestRestrictions();
            }, 0);
        }

        function toggleAuth() {
            const current = getState();

            if (current.loggedIn) {
                window.PMUser.logout();
                syncUi();
                closeDropdown();

                setTimeout(() => {
                    document.dispatchEvent(new CustomEvent('pm:viewchange'));
                    applyGuestRestrictions();
                }, 0);

                return;
            }

            closeDropdown();
            openLoginModal();
        }

        triggerBtn.addEventListener('click', (event) => {
            event.stopPropagation();
            dropdown.classList.toggle('is-open');
        });

        authMenuBtn?.addEventListener('click', toggleAuth);
        saveProfileBtn?.addEventListener('click', loginFromModal);

        logoutProfileBtn?.addEventListener('click', () => {
            window.PMUser.logout();
            syncUi();
            closeProfileModal();
            closeDropdown();

            setTimeout(() => {
                document.dispatchEvent(new CustomEvent('pm:viewchange'));
                applyGuestRestrictions();
            }, 0);
        });

        closeProfileBtn?.addEventListener('click', closeProfileModal);

        profileNameInput?.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                loginFromModal();
            }
        });

        profileModal.addEventListener('click', (event) => {
            if (event.target === profileModal) closeProfileModal();
        });

        document.addEventListener('click', (event) => {
            if (!dropdown.contains(event.target) && event.target !== triggerBtn) {
                closeDropdown();
            }
        });

        document.addEventListener('pm:user-changed', syncUi);
        document.addEventListener('pm:viewchange', () => setTimeout(applyGuestRestrictions, 0));

        let guestRefreshTimer = null;
        const guestObserver = new MutationObserver(() => {
            clearTimeout(guestRefreshTimer);
            guestRefreshTimer = setTimeout(() => {
                applyGuestRestrictions();
            }, 0);
        });

        guestObserver.observe(document.body, { childList: true, subtree: true });

        syncUi();
    });
})();