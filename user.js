/**
 * File: apps/user/user.js
 * Purpose: Handles simple code-based login plus protected user management.
 */
(function () {
    const STORAGE_KEY = 'pm_active_user_v2';
    const USERS_STORAGE_KEY = 'pm_users_v3';
    const USERS_ADMIN_PASSWORD = 'Edu1486!';

    const DEFAULT_USERS = [
        { id: 'user-1', name: 'Edu Baloja', code: 'EDU123' },
        { id: 'user-2', name: 'John Doe', code: 'JOHN456' },
        { id: 'user-3', name: 'Jane Smith', code: 'JANE789' }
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

    function normalizeName(value) {
        return String(value || '').trim();
    }

    function safeParse(raw, fallback) {
        try {
            const parsed = JSON.parse(raw);
            return parsed == null ? fallback : parsed;
        } catch {
            return fallback;
        }
    }

    function seedUsersIfNeeded() {
        const existing = safeParse(localStorage.getItem(USERS_STORAGE_KEY), null);
        if (!Array.isArray(existing) || !existing.length) {
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(DEFAULT_USERS));
        }
    }

    function getUsers() {
        seedUsersIfNeeded();
        const rows = safeParse(localStorage.getItem(USERS_STORAGE_KEY), []);
        return Array.isArray(rows)
            ? rows.map(user => ({
                id: user.id || `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                name: normalizeName(user.name),
                code: normalizeCode(user.code)
            })).filter(user => user.name && user.code)
            : [];
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(Array.isArray(users) ? users : []));
        document.dispatchEvent(new CustomEvent('pm:users-changed', { detail: getUsers() }));
        const active = getState();
        if (active.loggedIn && !findUserByCode(active.userCode)) {
            saveState({ loggedIn: false });
        } else if (active.loggedIn) {
            const matched = findUserByCode(active.userCode);
            saveState({
                displayName: matched.name,
                userCode: matched.code,
                loggedIn: true
            });
        }
    }

    function findUserByCode(code) {
        const normalized = normalizeCode(code);
        return getUsers().find(user => normalizeCode(user.code) === normalized) || null;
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
        'new','add','save','delete','edit','upload','import','export','apply','manage column',
        'manual activity','attachment','notes','history','tracking','address','start timer','stop timer'
    ];

    const ALWAYS_ALLOWED_IDS = new Set([
        'top-user-menu-btn','top-user-auth-btn','top-user-manage-btn','global-search-input','global-search-clear-btn',
        'top-osla-btn','top-alerts-btn','top-close-osla-modal-btn','top-close-alerts-modal-btn',
        'close-user-profile-modal-btn','save-user-profile-btn','logout-user-profile-btn',
        'users-password-open-btn','users-password-cancel-btn','close-users-password-modal-btn',
        'close-users-modal-btn','users-add-btn','users-clear-btn'
    ]);

    function ensureGuestModeStyles() {
        if (document.getElementById('pm-guest-mode-styles')) return;
        const style = document.createElement('style');
        style.id = 'pm-guest-mode-styles';
        style.textContent = `
            body.pm-guest-mode .pm-guest-disabled { opacity: 0.5 !important; cursor: not-allowed !important; filter: grayscale(0.15) !important; box-shadow: none !important; }
            body.pm-guest-mode .pm-guest-readonly { background: #f5f5f5 !important; cursor: not-allowed !important; }
            body.pm-user-logged-in .pm-guest-disabled,
            body.pm-user-logged-in .pm-guest-readonly { opacity: 1 !important; filter: none !important; cursor: pointer !important; }
            body.pm-user-logged-in .btn-primary,
            body.pm-user-logged-in .btn-outline,
            body.pm-user-logged-in .btn-danger,
            body.pm-user-logged-in button { opacity: 1; filter: none; }
            body.pm-user-logged-in button:disabled.pm-guest-disabled { opacity: 1 !important; filter: none !important; }
        `;
        document.head.appendChild(style);
    }

    function isAllowedElement(el) {
        if (!el) return false;
        if (ALWAYS_ALLOWED_IDS.has(el.id)) return true;
        if (el.closest('#top-user-dropdown, #user-profile-modal, #users-password-modal, #users-modal')) return true;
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
        if (el.closest('#user-profile-modal, #users-password-modal, #users-modal')) return false;
        if (el.id === 'global-search-input') return false;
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
        usersStorageKey: USERS_STORAGE_KEY,
        getUsers,
        saveUsers,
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
        seedUsersIfNeeded();

        const triggerBtn = document.getElementById('top-user-menu-btn');
        const avatarLabel = document.getElementById('top-user-avatar-label');
        const dropdown = document.getElementById('top-user-dropdown');
        const profileMenuBtn = document.getElementById('top-user-profile-btn');
        const manageUsersBtn = document.getElementById('top-user-manage-btn');
        const authMenuBtn = document.getElementById('top-user-auth-btn');

        const profileModal = document.getElementById('user-profile-modal');
        const closeProfileBtn = document.getElementById('close-user-profile-modal-btn');
        const profileNameInput = document.getElementById('user-profile-name-input');
        const profileEmailInput = document.getElementById('user-profile-email-input');
        const saveProfileBtn = document.getElementById('save-user-profile-btn');
        const logoutProfileBtn = document.getElementById('logout-user-profile-btn');
        const profileStateText = document.getElementById('user-profile-state-text');

        if (!triggerBtn || !dropdown || !profileModal) return;

        if (!document.getElementById('users-password-modal')) {
            const wrapper = document.createElement('div');
            wrapper.innerHTML = `
                <div id="users-password-modal" class="modal hidden">
                    <div class="modal-content users-password-modal-content">
                        <div class="modal-header">
                            <h3>User Management Access</h3>
                            <button id="close-users-password-modal-btn" class="modal-close-btn">✕</button>
                        </div>
                        <div class="modal-body">
                            <div class="form-group">
                                <label for="users-admin-password-input">Password</label>
                                <input id="users-admin-password-input" type="password" placeholder="Enter password">
                            </div>
                            <div id="users-password-state-text" class="users-state-text">Enter password to open the users list.</div>
                        </div>
                        <div class="modal-footer">
                            <button id="users-password-cancel-btn" class="btn-secondary">Cancel</button>
                            <button id="users-password-open-btn" class="btn-primary">Open</button>
                        </div>
                    </div>
                </div>
                <div id="users-modal" class="modal hidden">
                    <div class="modal-content users-modal-content">
                        <div class="modal-header">
                            <h3>Users</h3>
                            <button id="close-users-modal-btn" class="modal-close-btn">✕</button>
                        </div>
                        <div class="modal-body">
                            <div class="users-toolbar">
                                <div class="form-group">
                                    <label for="users-name-input">Username</label>
                                    <input id="users-name-input" type="text" placeholder="Enter username">
                                </div>
                                <div class="form-group">
                                    <label for="users-code-input">Code</label>
                                    <input id="users-code-input" type="text" placeholder="Enter code">
                                </div>
                                <button id="users-add-btn" class="btn-primary" type="button">Add User</button>
                                <button id="users-clear-btn" class="btn-secondary" type="button">Clear</button>
                            </div>
                            <div id="users-state-text" class="users-state-text">Manage usernames and login codes.</div>
                            <div class="users-table-wrap">
                                <table class="users-table">
                                    <thead>
                                        <tr>
                                            <th>Username</th>
                                            <th>Code</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody id="users-table-body"></tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            document.body.appendChild(wrapper);
        }

        const usersPasswordModal = document.getElementById('users-password-modal');
        const usersAdminPasswordInput = document.getElementById('users-admin-password-input');
        const usersPasswordStateText = document.getElementById('users-password-state-text');
        const closeUsersPasswordModalBtn = document.getElementById('close-users-password-modal-btn');
        const usersPasswordCancelBtn = document.getElementById('users-password-cancel-btn');
        const usersPasswordOpenBtn = document.getElementById('users-password-open-btn');

        const usersModal = document.getElementById('users-modal');
        const closeUsersModalBtn = document.getElementById('close-users-modal-btn');
        const usersNameInput = document.getElementById('users-name-input');
        const usersCodeInput = document.getElementById('users-code-input');
        const usersAddBtn = document.getElementById('users-add-btn');
        const usersClearBtn = document.getElementById('users-clear-btn');
        const usersTableBody = document.getElementById('users-table-body');
        const usersStateText = document.getElementById('users-state-text');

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

        let editingUserId = null;

        function closeDropdown() {
            dropdown.classList.remove('is-open');
        }

        function openLoginModal() {
            if (profileNameInput) profileNameInput.value = '';
            if (profileStateText) profileStateText.textContent = 'Enter your user code to log in.';
            if (logoutProfileBtn) logoutProfileBtn.style.display = 'none';
            profileModal.classList.remove('hidden');
            setTimeout(() => profileNameInput?.focus(), 0);
        }

        function closeProfileModal() {
            profileModal.classList.add('hidden');
        }

        function resetUsersForm() {
            editingUserId = null;
            if (usersNameInput) usersNameInput.value = '';
            if (usersCodeInput) usersCodeInput.value = '';
            if (usersAddBtn) usersAddBtn.textContent = 'Add User';
        }

        function renderUsersTable() {
            if (!usersTableBody) return;
            const users = getUsers();

            if (!users.length) {
                usersTableBody.innerHTML = `<tr><td colspan="3">No users yet.</td></tr>`;
                return;
            }

            usersTableBody.innerHTML = users.map(user => `
                <tr data-user-id="${user.id}">
                    <td>${user.name}</td>
                    <td>${user.code}</td>
                    <td class="users-actions-cell">
                        <div class="users-row-actions">
                            <button type="button" class="btn-outline users-edit-btn">Edit</button>
                            <button type="button" class="btn-danger users-delete-btn">Delete</button>
                        </div>
                    </td>
                </tr>
            `).join('');

            usersTableBody.querySelectorAll('.users-edit-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const row = btn.closest('tr');
                    const user = getUsers().find(item => item.id === row?.dataset.userId);
                    if (!user) return;
                    editingUserId = user.id;
                    if (usersNameInput) usersNameInput.value = user.name;
                    if (usersCodeInput) usersCodeInput.value = user.code;
                    if (usersAddBtn) usersAddBtn.textContent = 'Update User';
                    if (usersStateText) usersStateText.textContent = `Editing ${user.name}.`;
                });
            });

            usersTableBody.querySelectorAll('.users-delete-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const row = btn.closest('tr');
                    const users = getUsers().filter(item => item.id !== row?.dataset.userId);
                    saveUsers(users);
                    resetUsersForm();
                    renderUsersTable();
                    if (usersStateText) usersStateText.textContent = 'User deleted.';
                });
            });
        }

        function upsertUserFromForm() {
            const name = normalizeName(usersNameInput?.value);
            const code = normalizeCode(usersCodeInput?.value);

            if (!name) {
                usersStateText.textContent = 'Please enter a username.';
                usersNameInput?.focus();
                return;
            }

            if (!code) {
                usersStateText.textContent = 'Please enter a code.';
                usersCodeInput?.focus();
                return;
            }

            const users = getUsers();
            const duplicate = users.find(user => normalizeCode(user.code).toLowerCase() === code.toLowerCase() && user.id !== editingUserId);
            if (duplicate) {
                usersStateText.textContent = 'That code is already being used.';
                usersCodeInput?.focus();
                usersCodeInput?.select();
                return;
            }

            if (editingUserId) {
                const index = users.findIndex(user => user.id === editingUserId);
                if (index >= 0) {
                    users[index] = { ...users[index], name, code };
                }
                saveUsers(users);
                usersStateText.textContent = 'User updated.';
            } else {
                users.push({
                    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                    name,
                    code
                });
                saveUsers(users);
                usersStateText.textContent = 'User added.';
            }

            resetUsersForm();
            renderUsersTable();
        }

        function openUsersPasswordModal() {
            closeDropdown();
            if (usersAdminPasswordInput) usersAdminPasswordInput.value = '';
            if (usersPasswordStateText) usersPasswordStateText.textContent = 'Enter password to open the users list.';
            usersPasswordModal.classList.remove('hidden');
            setTimeout(() => usersAdminPasswordInput?.focus(), 0);
        }

        function closeUsersPasswordModal() {
            usersPasswordModal.classList.add('hidden');
        }

        function openUsersModal() {
            closeUsersPasswordModal();
            resetUsersForm();
            renderUsersTable();
            if (usersStateText) usersStateText.textContent = 'Manage usernames and login codes.';
            usersModal.classList.remove('hidden');
        }

        function closeUsersModal() {
            usersModal.classList.add('hidden');
            resetUsersForm();
        }

        function validateUsersPasswordAndOpen() {
            const value = String(usersAdminPasswordInput?.value || '');
            if (value !== USERS_ADMIN_PASSWORD) {
                usersPasswordStateText.textContent = 'Incorrect password.';
                usersAdminPasswordInput?.focus();
                usersAdminPasswordInput?.select();
                return;
            }
            openUsersModal();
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

            if (profileStateText) profileStateText.textContent = `Logged in as ${result.user.displayName}.`;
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

        manageUsersBtn?.addEventListener('click', openUsersPasswordModal);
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
        closeUsersPasswordModalBtn?.addEventListener('click', closeUsersPasswordModal);
        usersPasswordCancelBtn?.addEventListener('click', closeUsersPasswordModal);
        usersPasswordOpenBtn?.addEventListener('click', validateUsersPasswordAndOpen);
        closeUsersModalBtn?.addEventListener('click', closeUsersModal);
        usersAddBtn?.addEventListener('click', upsertUserFromForm);
        usersClearBtn?.addEventListener('click', () => {
            resetUsersForm();
            if (usersStateText) usersStateText.textContent = 'Form cleared.';
        });

        profileNameInput?.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                loginFromModal();
            }
        });

        usersAdminPasswordInput?.addEventListener('keydown', (event) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                validateUsersPasswordAndOpen();
            }
        });

        [usersNameInput, usersCodeInput].forEach(input => {
            input?.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    event.preventDefault();
                    upsertUserFromForm();
                }
            });
        });

        profileModal.addEventListener('click', (event) => {
            if (event.target === profileModal) closeProfileModal();
        });

        usersPasswordModal?.addEventListener('click', (event) => {
            if (event.target === usersPasswordModal) closeUsersPasswordModal();
        });

        usersModal?.addEventListener('click', (event) => {
            if (event.target === usersModal) closeUsersModal();
        });

        document.addEventListener('click', (event) => {
            if (!dropdown.contains(event.target) && event.target !== triggerBtn) {
                closeDropdown();
            }
        });

        document.addEventListener('pm:user-changed', syncUi);
        document.addEventListener('pm:users-changed', () => {
            renderUsersTable();
            syncUi();
        });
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
