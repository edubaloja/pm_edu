/**
 * File: apps/folders/foldersView.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

document.addEventListener("DOMContentLoaded", () => {
    const folderList = document.getElementById("folders-list");
    const newFolderBtn = document.getElementById("new-folder-btn");
    const folderEmpty = document.getElementById("folder-empty");
    const folderContent = document.getElementById("folder-content");
    const folderTitle = document.getElementById("folder-title");
    const folderDescription = document.getElementById("folder-description");
    const folderRecordsBody = document.getElementById("folder-records-body");
    let folderExtraWrap = document.getElementById("folder-extra-table-wrap");
    let folderExtraHead = document.getElementById("folder-extra-head-row");
    let folderExtraBody = document.getElementById("folder-extra-body");

    const folderModal = document.getElementById("folder-modal");
    const closeFolderModalBtn = document.getElementById("close-folder-modal");
    const saveFolderBtn = document.getElementById("save-folder-btn") || document.getElementById("create-folder-btn");
    const folderModalTitle = document.getElementById("folder-modal-title");
    const folderNameInput = document.getElementById("folder-name-input");
    const folderDescriptionInput = document.getElementById("folder-description-input");
    const folderColorInput = document.getElementById("folder-color-input");
    const folderSearchInput = document.getElementById("folder-search");
    const searchResults = document.getElementById("search-results");
    const selectedFolderItems = document.getElementById("selected-folder-items");

    const deleteFolderModal = document.getElementById("delete-folder-modal");
    const closeDeleteFolderModalBtn = document.getElementById("close-delete-folder-modal");
    const cancelDeleteFolderBtn = document.getElementById("cancel-delete-folder-btn");
    const confirmDeleteFolderBtn = document.getElementById("confirm-delete-folder-btn");
    const deleteFolderMessage = document.getElementById("delete-folder-message");

    if (!folderExtraWrap && folderContent) {
        const extraWrapper = document.createElement("div");
        extraWrapper.id = "folder-extra-table-wrap";
        extraWrapper.className = "folder-extra-table-wrap";
        extraWrapper.innerHTML = `
            <div class="folder-extra-header">
                <div>
                    <h4>Extra Editable Table</h4>
                    <p>Resizable rows and columns. Changes save automatically.</p>
                </div>
                <div class="folder-extra-toolbar"></div>
            </div>
            <div class="folder-table-wrap folder-extra-table-shell">
                <table class="folder-records-table folder-extra-records-table">
                    <thead>
                        <tr id="folder-extra-head-row"></tr>
                    </thead>
                    <tbody id="folder-extra-body"></tbody>
                    <tfoot>
                        <tr>
                            <td id="folder-extra-add-row-cell" class="folder-extra-add-row-cell" colspan="1">
                                <div class="folder-extra-stack-actions folder-extra-stack-actions-row">
                                    <button type="button" id="folder-extra-add-row-btn" class="folder-extra-mini-btn folder-extra-plus-btn" aria-label="Add row" title="Add row">+</button>
                                    <button type="button" id="folder-extra-remove-row-btn" class="folder-extra-mini-btn folder-extra-minus-btn" aria-label="Remove row" title="Remove last row">−</button>
                                </div>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        `;
        const contentHeader = folderContent.querySelector(".folder-content-header");
        const mainWrap = folderContent.querySelector(".folder-table-wrap");
        if (mainWrap) mainWrap.insertAdjacentElement("afterend", extraWrapper);
        else folderContent.appendChild(extraWrapper);
        folderExtraWrap = document.getElementById("folder-extra-table-wrap");
        folderExtraHead = document.getElementById("folder-extra-head-row");
        folderExtraBody = document.getElementById("folder-extra-body");
    }


    let folderNoteModal = document.getElementById("folder-note-modal");
    if (!folderNoteModal) {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = `
            <div id="folder-note-modal" class="modal hidden">
                <div class="modal-content manual-activity-modal-content">
                    <div class="modal-header">
                        <h3 id="folder-note-modal-title">Edit Comment</h3>
                        <button id="close-folder-note-modal" class="modal-close-btn">✕</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label for="folder-note-textarea">Note</label>
                            <textarea id="folder-note-textarea" rows="6" placeholder="Enter note"></textarea>
                        </div>
                    </div>
                    <div class="modal-footer task-modal-footer">
                        <button id="delete-folder-note-btn" class="btn-danger">Delete</button>
                        <button id="save-folder-note-btn" class="btn-primary">Save Comment</button>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrapper.firstElementChild);
        folderNoteModal = document.getElementById("folder-note-modal");
    }

    const folderNoteModalTitle = document.getElementById("folder-note-modal-title");
    const closeFolderNoteModalBtn = document.getElementById("close-folder-note-modal");
    const folderNoteTextarea = document.getElementById("folder-note-textarea");
    const saveFolderNoteBtn = document.getElementById("save-folder-note-btn");
    const deleteFolderNoteBtn = document.getElementById("delete-folder-note-btn");

    let folderNotesListModal = document.getElementById("folder-notes-list-modal");
    if (!folderNotesListModal) {
        const wrapper = document.createElement("div");
        wrapper.innerHTML = `
            <div id="folder-notes-list-modal" class="modal hidden">
                <div class="modal-content task-modal-content">
                    <div class="modal-header">
                        <h3 id="folder-notes-list-title">All Notes</h3>
                        <button id="close-folder-notes-list-modal" class="modal-close-btn">✕</button>
                    </div>
                    <div class="modal-body">
                        <div id="folder-notes-list-body" class="folder-notes-list-body"></div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(wrapper.firstElementChild);
        folderNotesListModal = document.getElementById("folder-notes-list-modal");
    }

    const folderNotesListTitle = document.getElementById("folder-notes-list-title");
    const folderNotesListBody = document.getElementById("folder-notes-list-body");
    const closeFolderNotesListModalBtn = document.getElementById("close-folder-notes-list-modal");

    let selectedItems = [];
    let folderIdToDelete = null;
    let activeFolderId = null;
    let currentEditingFolderId = null;
    let activeFolderNoteContext = null;

    const FOLDER_PASTEL_COLORS = [
        "#F8BBD0",
        "#FFD6A5",
        "#F9F7A1",
        "#C8E6C9",
        "#B3E5FC",
        "#D1C4E9",
        "#E0E0E0"
    ];

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text ?? "";
        return div.innerHTML;
    }

    function renderFolderColorPicker(selectedColor = "#F8BBD0") {
        if (!folderColorInput) return;

        let palette = document.getElementById("folder-pastel-palette");
        if (!palette) {
            palette = document.createElement("div");
            palette.id = "folder-pastel-palette";
            palette.className = "folder-pastel-palette";
            folderColorInput.insertAdjacentElement("afterend", palette);
        }

        folderColorInput.type = "hidden";
        folderColorInput.value = selectedColor;

        palette.innerHTML = FOLDER_PASTEL_COLORS.map(color => `
            <button
                type="button"
                class="folder-pastel-swatch${String(color).toLowerCase() === String(selectedColor).toLowerCase() ? " active" : ""}"
                data-color="${color}"
                style="background:${color};"
                aria-label="Select folder color ${color}"
                title="${color}"
            ></button>
        `).join("");

        palette.querySelectorAll(".folder-pastel-swatch").forEach((btn) => {
            btn.addEventListener("click", () => {
                folderColorInput.value = btn.dataset.color || FOLDER_PASTEL_COLORS[0];
                renderFolderColorPicker(folderColorInput.value);
            });
        });
    }

    function getFolders() {
        return Array.isArray(FoldersDB.getFolders()) ? FoldersDB.getFolders() : [];
    }

    function saveFolders(folders) {
        FoldersDB.saveFolders(folders);
    }

    function matchesFolderItem(entry, target) {
        if (!entry || !target) return false;
        const sameType = String(entry.type || "") === String(target.type || "");
        const sameId = String(entry.id || "") === String(target.id || "");
        const sameProject = String(entry.projectId || "") === String(target.projectId || "");
        const sameSo = String(entry.soId || "") === String(target.soId || "");
        const samePo = String(entry.poId || "") === String(target.poId || "");
        return (sameType && sameId) || (sameType && sameProject && sameSo && samePo);
    }

    function toRemarksList(item) {
        if (Array.isArray(item?.remarksList)) {
            return item.remarksList
                .map(x => String(x || "").trim())
                .filter(Boolean);
        }
        if (item?.remarks) {
            return String(item.remarks)
                .split(/\r?\n/)
                .map(x => x.trim())
                .filter(Boolean);
        }
        return [];
    }

    function getAllLinkableItems() {
        const projects = (typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getProjects === "function")
            ? ProjectsDB.getProjects()
            : [];

        const items = [];

        projects.forEach(project => {
            items.push({
                type: "project",
                id: project.projectId,
                projectId: project.projectId,
                soId: "",
                poId: "",
                name: `${project.projectId || "-"} | ${project.opportunityName || "Untitled Project"}`,
                manualStatus: "",
                remarks: "",
                remarksList: []
            });

            (project.salesOrders || []).forEach(so => {
                items.push({
                    type: "so",
                    id: so.soId,
                    projectId: project.projectId,
                    soId: so.soId,
                    poId: "",
                    name: `${so.soNumber || so.soId || "-"} | ${so.clientName || "-"}`,
                    manualStatus: "",
                    remarks: "",
                    remarksList: []
                });

                (so.purchaseOrders || []).forEach(po => {
                    items.push({
                        type: "po",
                        id: po.poId,
                        projectId: project.projectId,
                        soId: so.soId,
                        poId: po.poId,
                        name: `${po.vendorPO || po.poId || "-"} | ${po.vendorName || "-"}`,
                        manualStatus: "",
                        remarks: "",
                        remarksList: []
                    });
                });
            });
        });

        return items;
    }


    function makeTableColumn(index, patch = {}) {
        return {
            id: patch.id || `col${index + 1}`,
            label: String(patch.label || `Header ${index + 1}`).trim() || `Header ${index + 1}`,
            width: Math.max(120, Number(patch.width) || 160),
            headerColor: String(patch.headerColor || ""),
            fillColor: String(patch.fillColor || "")
        };
    }

    function makeTableRow(columns, rowIndex, patch = {}) {
        const rowId = patch.id || `row-${Date.now()}-${rowIndex}-${Math.random().toString(36).slice(2, 6)}`;
        const sourceCells = patch.cells && typeof patch.cells === "object" ? patch.cells : {};
        const cells = {};
        (columns || []).forEach((col) => {
            const current = sourceCells[col.id] && typeof sourceCells[col.id] === "object" ? sourceCells[col.id] : {};
            cells[col.id] = {
                text: String(current.text || ""),
                color: String(current.color || "")
            };
        });
        return {
            id: rowId,
            height: Math.max(34, Number(patch.height) || 38),
            color: String(patch.color || ""),
            cells
        };
    }

    function getDefaultCustomTable() {
        const columns = Array.from({ length: 5 }, (_, index) => makeTableColumn(index));
        const rows = Array.from({ length: 3 }, (_, index) => makeTableRow(columns, index));
        return {
            headerColor: "#cbd5e1",
            columns,
            rows
        };
    }

    function normalizeCustomTable(table) {
        const defaults = getDefaultCustomTable();
        const sourceColumns = Array.isArray(table?.columns) && table.columns.length ? table.columns : defaults.columns;
        const columns = sourceColumns.map((col, index) => makeTableColumn(index, col));
        const sourceRows = Array.isArray(table?.rows) && table.rows.length ? table.rows : defaults.rows;
        const rows = sourceRows.map((row, index) => makeTableRow(columns, index, row));
        return {
            headerColor: String(table?.headerColor || defaults.headerColor || "#e5e7eb"),
            columns,
            rows: rows.map((row, index) => makeTableRow(columns, index, row))
        };
    }

    function resolveFolderCellColor(table, row, col) {
        const cell = row?.cells?.[col?.id] || {};
        return "#ffffff";
    }

    function normalizeFolder(folder) {
        return {
            folderId: folder.folderId,
            folderName: folder.folderName || folder.name || "",
            description: folder.description || "",
            color: folder.color || "#3b82f6",
            customTable: normalizeCustomTable(folder.customTable),
            items: Array.isArray(folder.items)
                ? folder.items.map(normalizeItem).filter(Boolean)
                : []
        };
    }

    function normalizeItem(item) {
        if (!item) return null;

        const base = {
            type: item.type,
            id: item.id || item.projectId || item.soId || item.poId,
            projectId: item.projectId || "",
            soId: item.soId || "",
            poId: item.poId || "",
            name: item.name || item.label || item.id || "",
            manualStatus: item.manualStatus || "",
            remarksList: toRemarksList(item)
        };

        base.remarks = base.remarksList.join("\n");

        if (base.projectId || base.soId || base.poId) return base;

        const all = getAllLinkableItems();
        let found = null;

        if (item.type === "project") found = all.find(x => x.type === "project" && x.projectId === item.id);
        if (item.type === "so") found = all.find(x => x.type === "so" && x.soId === item.id);
        if (item.type === "po") found = all.find(x => x.type === "po" && x.poId === item.id);

        return {
            ...base,
            projectId: found?.projectId || (item.type === "project" ? item.id : ""),
            soId: found?.soId || (item.type === "so" ? item.id : ""),
            poId: found?.poId || (item.type === "po" ? item.id : ""),
            name: item.name || found?.name || item.id || ""
        };
    }

    function resetFolderModal() {
        currentEditingFolderId = null;
        folderNameInput.value = "";
        folderDescriptionInput.value = "";
        if (folderColorInput) folderColorInput.value = FOLDER_PASTEL_COLORS[0];
        renderFolderColorPicker(folderColorInput?.value || FOLDER_PASTEL_COLORS[0]);
        folderSearchInput.value = "";
        searchResults.innerHTML = "";
        selectedItems = [];
        folderModalTitle.textContent = "Create Folder";
        if (saveFolderBtn) saveFolderBtn.textContent = "Save Folder";
        renderSelectedItems();
    }

    function openFolderModal() {
        resetFolderModal();
        folderModal.classList.remove("hidden");
        folderNameInput.focus();
    }

    function closeFolderModal() {
        folderModal.classList.add("hidden");
        resetFolderModal();
    }

    function openDeleteFolderModal(folderId, folderName) {
        folderIdToDelete = folderId;
        deleteFolderMessage.textContent = `Are you sure you want to delete "${folderName}"?`;
        deleteFolderModal.classList.remove("hidden");
    }

    function closeDeleteFolderModal() {
        folderIdToDelete = null;
        deleteFolderModal.classList.add("hidden");
    }

    function renderSelectedItems() {
        selectedFolderItems.innerHTML = "";

        if (!selectedItems.length) {
            selectedFolderItems.innerHTML = `<li class="empty-text">No selected items yet.</li>`;
            return;
        }

        selectedItems.forEach((item, index) => {
            const li = document.createElement("li");
            li.className = "selected-folder-item";
            li.innerHTML = `
                <span>${escapeHtml(item.name)}</span>
                <button type="button" class="remove-selected-item-btn" data-index="${index}">Remove</button>
            `;

            li.querySelector(".remove-selected-item-btn")?.addEventListener("click", () => {
                selectedItems.splice(index, 1);
                renderSelectedItems();
                renderSearchResults(folderSearchInput.value.trim());
            });

            selectedFolderItems.appendChild(li);
        });
    }

    function renderSearchResults(query) {
        searchResults.innerHTML = "";

        if (!query) return;

        const allItems = getAllLinkableItems();
        const normalizedQuery = query.toLowerCase();

        const filtered = allItems.filter(item => {
            const alreadySelected = selectedItems.some(selected => matchesFolderItem(selected, item));
            return !alreadySelected && item.name.toLowerCase().includes(normalizedQuery);
        });

        if (!filtered.length) {
            searchResults.innerHTML = `<li class="empty-text">No results found.</li>`;
            return;
        }

        filtered.forEach(item => {
            const li = document.createElement("li");
            li.className = "search-result-item";
            li.innerHTML = `
                <span>${escapeHtml(item.name)}</span>
                <button type="button" class="btn-outline">Add</button>
            `;

            li.querySelector("button")?.addEventListener("click", () => {
                selectedItems.push(normalizeItem(item));
                folderSearchInput.value = "";
                searchResults.innerHTML = "";
                renderSelectedItems();
            });

            searchResults.appendChild(li);
        });
    }

    function saveFolder() {
        const folderName = folderNameInput.value.trim();
        const description = folderDescriptionInput.value.trim();
        const color = (folderColorInput?.value || FOLDER_PASTEL_COLORS[0]).trim() || FOLDER_PASTEL_COLORS[0];

        if (!folderName) {
            folderNameInput.focus();
            return;
        }

        const folders = getFolders().map(normalizeFolder);

        const existingFolder = currentEditingFolderId
            ? folders.find(folder => folder.folderId === currentEditingFolderId)
            : null;

        const payload = {
            folderId: currentEditingFolderId || Date.now(),
            folderName,
            description,
            color,
            customTable: normalizeCustomTable(existingFolder?.customTable),
            items: selectedItems.map(item => {
                const normalizedItem = normalizeItem(item);
                return {
                    ...normalizedItem,
                    remarksList: toRemarksList(item),
                    remarks: toRemarksList(item).join("\n")
                };
            })
        };

        if (currentEditingFolderId) {
            const index = folders.findIndex(folder => folder.folderId === currentEditingFolderId);
            if (index >= 0) folders[index] = payload;
            else folders.push(payload);
        } else {
            folders.push(payload);
        }

        saveFolders(folders);
        activeFolderId = payload.folderId;
        closeFolderModal();
        renderFolders();
        selectFolder(payload.folderId);
    }

    function openProjectsView() {
        const navTarget = document.querySelector('.nav-item[data-target="projects-view"]');
        if (navTarget) navTarget.click();
    }


    function getActiveViewId() {
        return document.querySelector('.tab-content.active')?.id || '';
    }

    function restoreViewAfterProjectModalCloses(viewId, modalIds = ['project-modal']) {
        if (!viewId || !Array.isArray(modalIds) || !modalIds.length) return;

        const modals = modalIds
            .map(id => document.getElementById(id))
            .filter(Boolean);

        if (!modals.length) return;

        const restore = () => {
            const hasVisibleModal = modals.some(modal => !modal.classList.contains('hidden'));
            if (hasVisibleModal) return;

            document.querySelectorAll('.tab-content').forEach(section => section.classList.remove('active'));
            document.getElementById(viewId)?.classList.add('active');
            document.querySelectorAll('.nav-item').forEach(item => {
                item.classList.toggle('active', item.getAttribute('data-target') === viewId);
            });

            modals.forEach(modal => {
                modal.removeEventListener('click', handleModalClick, true);
            });
            document.removeEventListener('keydown', handleModalEscape, true);
        };

        const handleModalClick = () => setTimeout(restore, 0);
        const handleModalEscape = (event) => {
            if (event.key === 'Escape') setTimeout(restore, 0);
        };

        modals.forEach(modal => {
            modal.addEventListener('click', handleModalClick, true);
        });
        document.addEventListener('keydown', handleModalEscape, true);
    }

    function findProjectRefFromItem(item) {
        const all = getAllLinkableItems();
        const normalizedName = String(item?.name || "").toLowerCase();

        if (item?.projectId) {
            const byProjectId = all.find(x => x.type === "project" && String(x.projectId) === String(item.projectId));
            if (byProjectId) return byProjectId;
        }

        if (item?.type === "project") {
            const byOwnId = all.find(x => x.type === "project" && String(x.projectId) === String(item.id || item.projectId));
            if (byOwnId) return byOwnId;
        }

        if (normalizedName) {
            const byName = all.find(x => x.type === "project" && String(x.name || "").toLowerCase() === normalizedName);
            if (byName) return byName;
        }

        return null;
    }

    function openLinkedItem(item) {
        const normalized = normalizeItem(item);
        if (!normalized) return;

        const currentViewId = getActiveViewId();

        if (normalized.type === "project") {
            const resolvedProject = findProjectRefFromItem(normalized);
            const projectId = resolvedProject?.projectId || normalized.projectId || normalized.id;
            if (projectId && typeof window.openEditProjectModal === "function") {
                restoreViewAfterProjectModalCloses(currentViewId, ['project-modal']);
                setTimeout(() => window.openEditProjectModal(projectId), 0);
            }
            return;
        }

        if (normalized.type === "so" && typeof window.openProjectSalesOrderFromCalendar === "function") {
            restoreViewAfterProjectModalCloses(currentViewId, ['project-modal', 'sales-order-modal']);
            setTimeout(() => window.openProjectSalesOrderFromCalendar(normalized.projectId, normalized.soId || normalized.id), 0);
            return;
        }

        if (normalized.type === "po" && typeof window.openProjectPurchaseOrderFromCalendar === "function") {
            restoreViewAfterProjectModalCloses(currentViewId, ['project-modal', 'sales-order-modal', 'purchase-order-modal']);
            setTimeout(() => window.openProjectPurchaseOrderFromCalendar(normalized.projectId, normalized.soId, normalized.poId || normalized.id), 0);
        }
    }

    function saveFolderItemField(folderId, itemRef, key, value) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const targetRef = typeof itemRef === "object"
            ? normalizeItem(itemRef)
            : { id: itemRef };

        const item = (folder.items || []).find(entry =>
            matchesFolderItem(entry, targetRef) || String(entry.id) === String(targetRef.id)
        );

        if (!item) return false;

        if (key === "remarksList") {
            item.remarksList = Array.isArray(value)
                ? value.map(x => String(x || "").trim()).filter(Boolean)
                : [];
            item.remarks = item.remarksList.join("\n");
        } else {
            item[key] = String(value || "").trim();
        }

        saveFolders(folders);
        return true;
    }

    function closeFolderNoteModal() {
        activeFolderNoteContext = null;
        folderNoteTextarea.value = "";
        folderNoteModal.classList.add("hidden");
    }

    function openFolderRemarkModal(folderId, item, remarkIndex) {
        const remarksList = toRemarksList(item);
        const normalizedIndex = Number.isInteger(remarkIndex) ? remarkIndex : null;

        activeFolderNoteContext = {
            folderId,
            itemRef: normalizeItem(item),
            index: normalizedIndex
        };

        const currentRemark = Number.isInteger(normalizedIndex)
            ? (remarksList[normalizedIndex] || "")
            : "";

        folderNoteModalTitle.textContent = Number.isInteger(normalizedIndex) ? "Edit Comment" : "Add Comment";
        folderNoteTextarea.value = currentRemark;

        if (deleteFolderNoteBtn) {
            deleteFolderNoteBtn.style.display = Number.isInteger(normalizedIndex) ? "inline-flex" : "none";
        }

        folderNoteModal.classList.remove("hidden");
        folderNoteTextarea.focus();
        folderNoteTextarea.setSelectionRange(
            folderNoteTextarea.value.length,
            folderNoteTextarea.value.length
        );
    }

    function saveFolderRemarkFromModal() {
        if (!activeFolderNoteContext) return;

        const { folderId, itemRef, index } = activeFolderNoteContext;
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        const item = folder?.items?.find(entry =>
            matchesFolderItem(entry, itemRef) || String(entry.id) === String(itemRef?.id)
        );

        if (!item) return;

        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        const rawValue = String(folderNoteTextarea.value || "").trim();
        const nextValue = rawValue ? `${actorName}: ${rawValue}` : "";
        if (!nextValue) {
            folderNoteTextarea.focus();
            return;
        }

        const currentList = toRemarksList(item);

        if (Number.isInteger(index)) {
            currentList[index] = nextValue;
        } else {
            currentList.push(nextValue);
        }

        saveFolderItemField(folderId, itemRef, "remarksList", currentList);
        closeFolderNoteModal();
        selectFolder(folderId);
    }

    function deleteFolderRemarkFromModal() {
        if (!activeFolderNoteContext) return;

        const { folderId, itemRef, index } = activeFolderNoteContext;
        if (!Number.isInteger(index)) return;

        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        const item = folder?.items?.find(entry =>
            matchesFolderItem(entry, itemRef) || String(entry.id) === String(itemRef?.id)
        );

        if (!item) return;

        const currentList = toRemarksList(item).filter((_, itemIndex) => itemIndex !== index);
        saveFolderItemField(folderId, itemRef, "remarksList", currentList);
        closeFolderNoteModal();
        selectFolder(folderId);
    }

    function closeFolderNotesListModal() {
        folderNotesListModal.classList.add("hidden");
        folderNotesListBody.innerHTML = "";
    }

    function openFolderNotesListModal(folderId, item) {
        const remarksList = toRemarksList(item);
        folderNotesListTitle.textContent = `${item.name || "Linked Record"} — Comments`;

        if (!remarksList.length) {
            folderNotesListBody.innerHTML = `<div class="empty-text">No comments yet.</div>`;
        } else {
            folderNotesListBody.innerHTML = `
                <div class="folder-notes-popup-list">
                    ${remarksList.map((entry, index) => `
                        <div class="folder-notes-popup-item">
                            <div class="folder-notes-popup-text">${escapeHtml(entry)}</div>
                            <button
                                type="button"
                                class="btn-outline folder-notes-popup-edit-btn"
                                data-remark-index="${index}">
                                Edit
                            </button>
                        </div>
                    `).join("")}
                </div>
            `;

            folderNotesListBody.querySelectorAll(".folder-notes-popup-edit-btn").forEach(btn => {
                btn.addEventListener("click", () => {
                    closeFolderNotesListModal();
                    openFolderRemarkModal(folderId, item, Number(btn.dataset.remarkIndex || 0));
                });
            });
        }

        folderNotesListModal.classList.remove("hidden");
    }

    function renderRemarksList(folderId, item) {
    const remarksList = toRemarksList(item);
    const firstNote = remarksList.length ? remarksList[0] : "";

    return `
        <div class="folder-remarks-inline">
            <span class="folder-remark-text folder-remark-text-inline ${!firstNote ? "empty-text" : ""}">
                ${escapeHtml(firstNote || "No comments yet.")}
            </span>

            <div class="folder-remarks-actions">
                ${remarksList.length > 1 ? `
                    <button
                        type="button"
                        class="folder-view-more-notes-btn"
                        title="View all comments">
                        View (${remarksList.length})
                    </button>
                ` : ""}

                ${remarksList.length > 0 ? `
                    <button
                        type="button"
                        class="folder-remark-edit-icon"
                        data-remark-index="0"
                        title="Edit first note">
                        <i class="fas fa-pen"></i>
                    </button>
                ` : ""}

                <button
                    type="button"
                    class="folder-remark-add-icon"
                    title="Add comment">
                    <i class="fas fa-plus"></i>
                </button>
            </div>
        </div>
    `;
}

    function saveFolderCustomTable(folderId, nextTable) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;
        folder.customTable = normalizeCustomTable(nextTable);
        saveFolders(folders);
        return true;
    }

    function addFolderCustomTableColumn(folderId, afterColId = null) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        const insertAt = afterColId == null
            ? table.columns.length
            : Math.max(0, table.columns.findIndex((col) => String(col.id) === String(afterColId)) + 1);

        const newColumn = makeTableColumn(insertAt, { id: `col${Date.now()}${Math.random().toString(36).slice(2, 5)}` });
        table.columns.splice(insertAt, 0, newColumn);
        table.columns = table.columns.map((col, index) => makeTableColumn(index, col));
        table.rows = table.rows.map((row, rowIndex) => makeTableRow(table.columns, rowIndex, row));
        folder.customTable = table;
        saveFolders(folders);
        selectFolder(folderId);
        return true;
    }

    function addFolderCustomTableRow(folderId, afterRowId = null) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        const insertAt = afterRowId == null
            ? table.rows.length
            : Math.max(0, table.rows.findIndex((row) => String(row.id) === String(afterRowId)) + 1);

        table.rows.splice(insertAt, 0, makeTableRow(table.columns, insertAt, { id: `row${Date.now()}${Math.random().toString(36).slice(2, 5)}` }));
        table.rows = table.rows.map((row, rowIndex) => makeTableRow(table.columns, rowIndex, row));
        folder.customTable = table;
        saveFolders(folders);
        selectFolder(folderId);
        return true;
    }

    function removeFolderCustomTableColumn(folderId, colId = null) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        if (table.columns.length <= 1) return false;

        const removeIndex = colId == null
            ? table.columns.length - 1
            : table.columns.findIndex((col) => String(col.id) === String(colId));

        if (removeIndex < 0) return false;

        table.columns.splice(removeIndex, 1);
        table.columns = table.columns.map((col, index) => makeTableColumn(index, col));
        table.rows = table.rows.map((row, rowIndex) => makeTableRow(table.columns, rowIndex, row));

        folder.customTable = table;
        saveFolders(folders);
        selectFolder(folderId);
        return true;
    }

    function removeFolderCustomTableRow(folderId, rowId = null) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        if (table.rows.length <= 1) return false;

        const removeIndex = rowId == null
            ? table.rows.length - 1
            : table.rows.findIndex((row) => String(row.id) === String(rowId));

        if (removeIndex < 0) return false;

        table.rows.splice(removeIndex, 1);
        table.rows = table.rows.map((row, rowIndex) => makeTableRow(table.columns, rowIndex, row));
        folder.customTable = table;
        saveFolders(folders);
        selectFolder(folderId);
        return true;
    }

    function updateFolderCustomHeader(folderId, colId, patch = {}) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        table.columns = table.columns.map((col) => {
            if (String(col.id) !== String(colId)) return col;
            return {
                ...col,
                label: patch.label != null ? (String(patch.label || "").trim() || col.label) : col.label,
                width: patch.width != null ? Math.max(120, Number(patch.width) || col.width) : col.width
            };
        });
        table.rows = table.rows.map((row, rowIndex) => makeTableRow(table.columns, rowIndex, row));
        folder.customTable = table;
        saveFolders(folders);
        return true;
    }

    function updateFolderCustomHeaderColor(folderId, color) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        table.headerColor = String(color || "#e5e7eb");
        folder.customTable = table;
        saveFolders(folders);
        selectFolder(folderId);
        return true;
    }

    function updateFolderCustomColumnAppearance(folderId, colId, patch = {}) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        table.columns = table.columns.map((col) => {
            if (String(col.id) !== String(colId)) return col;
            return {
                ...col,
                headerColor: patch.headerColor != null ? String(patch.headerColor || "") : String(col.headerColor || ""),
                fillColor: patch.fillColor != null ? String(patch.fillColor || "") : String(col.fillColor || "")
            };
        });
        folder.customTable = table;
        saveFolders(folders);
        selectFolder(folderId);
        return true;
    }

    function updateFolderCustomRowAppearance(folderId, rowId, patch = {}) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        table.rows = table.rows.map((row, rowIndex) => {
            const nextRow = makeTableRow(table.columns, rowIndex, row);
            if (String(nextRow.id) !== String(rowId)) return nextRow;
            nextRow.color = patch.color != null ? String(patch.color || "") : String(nextRow.color || "");
            return nextRow;
        });
        folder.customTable = table;
        saveFolders(folders);
        selectFolder(folderId);
        return true;
    }


    function updateFolderCustomColumnWidth(folderId, colId, width) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        table.columns = table.columns.map((col) => (
            String(col.id) === String(colId)
                ? { ...col, width: Math.max(120, Number(width) || col.width || 160) }
                : col
        ));
        table.rows = table.rows.map((row, rowIndex) => makeTableRow(table.columns, rowIndex, row));
        folder.customTable = table;
        saveFolders(folders);
        return true;
    }

    function updateFolderCustomRowHeight(folderId, rowId, height) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        table.rows = table.rows.map((row, rowIndex) => {
            const nextRow = makeTableRow(table.columns, rowIndex, row);
            if (String(nextRow.id) !== String(rowId)) return nextRow;
            nextRow.height = Math.max(30, Number(height) || nextRow.height || 32);
            return nextRow;
        });
        folder.customTable = table;
        saveFolders(folders);
        return true;
    }

    function updateFolderCustomCell(folderId, rowId, colId, patch = {}) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return false;

        const table = normalizeCustomTable(folder.customTable);
        table.rows = table.rows.map((row, rowIndex) => {
            if (String(row.id) !== String(rowId)) return makeTableRow(table.columns, rowIndex, row);
            const nextRow = makeTableRow(table.columns, rowIndex, row);
            const currentCell = nextRow.cells[colId] || { text: "", color: "#ffffff" };
            nextRow.cells[colId] = {
                text: patch.text != null ? String(patch.text) : String(currentCell.text || ""),
                color: patch.color != null ? String(patch.color || "") : String(currentCell.color || "")
            };
            return nextRow;
        });

        folder.customTable = table;
        saveFolders(folders);
        return true;
    }

    function renderFolderExtraTable(folder) {
        if (!folderExtraWrap || !folderExtraHead || !folderExtraBody) return;

        const table = normalizeCustomTable(folder?.customTable);
        folderExtraWrap.style.display = "block";

        folderExtraHead.innerHTML = `${table.columns.map((col) => `
            <th data-col-id="${escapeHtml(col.id)}" style="width:${Number(col.width) || 160}px; background:#94a3b8;">
                <div class="folder-extra-header-cell">
                    <input
                        type="text"
                        class="folder-extra-col-label"
                        data-col-id="${escapeHtml(col.id)}"
                        value="${escapeHtml(col.label)}"
                        placeholder="Header"
                    >
                    <div class="folder-extra-inline-actions folder-extra-header-actions">
                        <button type="button" class="folder-extra-mini-btn folder-extra-inline-btn folder-extra-add-col-inline" data-col-id="${escapeHtml(col.id)}" aria-label="Add column after this column" title="Add column after this column">+</button>
                        <button type="button" class="folder-extra-mini-btn folder-extra-inline-btn folder-extra-remove-col-inline" data-col-id="${escapeHtml(col.id)}" aria-label="Remove this column" title="Remove this column">−</button>
                    </div>
                    <button type="button" class="folder-extra-col-resizer" data-col-id="${escapeHtml(col.id)}" title="Drag to resize column" aria-label="Resize column"></button>
                </div>
            </th>
        `).join("")}`;

        folderExtraBody.innerHTML = table.rows.map((row) => `
            <tr data-folder-extra-row-id="${escapeHtml(row.id)}" style="height:${Math.max(30, Number(row.height) || 32)}px;">
                ${table.columns.map((col, colIndex) => {
                    const cell = row.cells?.[col.id] || { text: "", color: "" };
                    return `
                        <td data-col-id="${escapeHtml(col.id)}" style="width:${Number(col.width) || 160}px; background:#ffffff; height:${Math.max(30, Number(row.height) || 32)}px;">
                            <div class="folder-extra-cell-wrap ${colIndex === 0 ? 'folder-extra-cell-wrap-first' : ''}">
                                ${colIndex === 0 ? `
                                    <div class="folder-extra-inline-actions folder-extra-row-actions">
                                        <button type="button" class="folder-extra-mini-btn folder-extra-inline-btn folder-extra-add-row-inline" data-row-id="${escapeHtml(row.id)}" aria-label="Add row below this row" title="Add row below this row">+</button>
                                        <button type="button" class="folder-extra-mini-btn folder-extra-inline-btn folder-extra-remove-row-inline" data-row-id="${escapeHtml(row.id)}" aria-label="Remove this row" title="Remove this row">−</button>
                                    </div>
                                ` : ""}
                                <textarea
                                    class="folder-extra-cell-textarea"
                                    data-col-id="${escapeHtml(col.id)}"
                                    placeholder="Type here..."
                                >${escapeHtml(cell.text || "")}</textarea>
                                <button type="button" class="folder-extra-row-resizer ${colIndex === 0 ? '' : 'folder-extra-row-resizer-ghost'}" data-row-id="${escapeHtml(row.id)}" title="Drag to resize row" aria-label="Resize row"></button>
                            </div>
                        </td>
                    `;
                }).join("")}
            </tr>
        `).join("");

        folderExtraHead.querySelectorAll(".folder-extra-col-label").forEach((input) => {
            input.oninput = (event) => {
                updateFolderCustomHeader(folder.folderId, event.target.dataset.colId, { label: event.target.value });
            };
        });

        folderExtraBody.querySelectorAll(".folder-extra-cell-textarea").forEach((input) => {
            input.oninput = (event) => {
                const row = event.target.closest("tr");
                updateFolderCustomCell(folder.folderId, row?.dataset.folderExtraRowId || "", event.target.dataset.colId, { text: event.target.value });
            };
        });

        folderExtraHead.querySelectorAll('.folder-extra-add-col-inline').forEach((btn) => {
            btn.onclick = () => { if (activeFolderId != null) addFolderCustomTableColumn(activeFolderId, btn.dataset.colId); };
        });
        folderExtraHead.querySelectorAll('.folder-extra-remove-col-inline').forEach((btn) => {
            btn.onclick = () => { if (activeFolderId != null) removeFolderCustomTableColumn(activeFolderId, btn.dataset.colId); };
        });
        folderExtraBody.querySelectorAll('.folder-extra-add-row-inline').forEach((btn) => {
            btn.onclick = () => { if (activeFolderId != null) addFolderCustomTableRow(activeFolderId, btn.dataset.rowId); };
        });
        folderExtraBody.querySelectorAll('.folder-extra-remove-row-inline').forEach((btn) => {
            btn.onclick = () => { if (activeFolderId != null) removeFolderCustomTableRow(activeFolderId, btn.dataset.rowId); };
        });

        const startResize = (kind, id, startEvent) => {
            startEvent.preventDefault();
            const startX = startEvent.clientX;
            const startY = startEvent.clientY;
            const startWidth = kind === 'col'
                ? Number(table.columns.find((col) => String(col.id) === String(id))?.width || 160)
                : 0;
            const startHeight = kind === 'row'
                ? Number(table.rows.find((row) => String(row.id) === String(id))?.height || 32)
                : 0;

            document.body.classList.add('folder-extra-resizing');

            const onMove = (moveEvent) => {
                if (kind === 'col') {
                    const width = Math.max(120, startWidth + (moveEvent.clientX - startX));
                    folderExtraHead.querySelectorAll(`th[data-col-id="${CSS.escape(String(id))}"]`).forEach((el) => {
                        el.style.width = `${width}px`;
                    });
                    folderExtraBody.querySelectorAll(`td[data-col-id="${CSS.escape(String(id))}"]`).forEach((el) => {
                        el.style.width = `${width}px`;
                    });
                } else {
                    const height = Math.max(30, startHeight + (moveEvent.clientY - startY));
                    const rowEl = folderExtraBody.querySelector(`tr[data-folder-extra-row-id="${CSS.escape(String(id))}"]`);
                    if (rowEl) {
                        rowEl.style.height = `${height}px`;
                        rowEl.querySelectorAll('td').forEach((td) => td.style.height = `${height}px`);
                    }
                }
            };

            const onUp = (upEvent) => {
                document.removeEventListener('mousemove', onMove);
                document.removeEventListener('mouseup', onUp);
                document.body.classList.remove('folder-extra-resizing');
                if (kind === 'col') {
                    const width = Math.max(120, startWidth + (upEvent.clientX - startX));
                    updateFolderCustomColumnWidth(folder.folderId, id, width);
                } else {
                    const height = Math.max(30, startHeight + (upEvent.clientY - startY));
                    updateFolderCustomRowHeight(folder.folderId, id, height);
                }
            };

            document.addEventListener('mousemove', onMove);
            document.addEventListener('mouseup', onUp);
        };

        folderExtraHead.querySelectorAll('.folder-extra-col-resizer').forEach((handle) => {
            handle.onmousedown = (event) => startResize('col', handle.dataset.colId, event);
        });

        folderExtraBody.querySelectorAll('.folder-extra-row-resizer').forEach((handle) => {
            handle.onmousedown = (event) => startResize('row', handle.dataset.rowId, event);
        });
    }

    function renderFolderRecords(folder) {
        const items = Array.isArray(folder.items) ? folder.items : [];
        folderRecordsBody.innerHTML = "";

        if (!items.length) {
            folderRecordsBody.innerHTML = `
                <tr class="folder-empty-row">
                    <td colspan="4">No selected items yet.</td>
                </tr>
            `;
            renderFolderExtraTable(folder);
            return;
        }

        items.forEach(item => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>
                    <span class="folder-record-label">${escapeHtml(item.type)}</span>
                </td>
                <td>
                    <a href="#" class="folder-record-link folder-record-link-${escapeHtml(item.type)}">${escapeHtml(item.name)}</a>
                </td>
                <td>
                    <select class="folder-manual-status">
                        <option value="" ${!item.manualStatus ? "selected" : ""}>-</option>
                        <option value="Open" ${item.manualStatus === "Open" ? "selected" : ""}>Open</option>
                        <option value="In Progress" ${item.manualStatus === "In Progress" ? "selected" : ""}>In Progress</option>
                        <option value="On Hold" ${item.manualStatus === "On Hold" ? "selected" : ""}>On Hold</option>
                        <option value="Completed" ${item.manualStatus === "Completed" ? "selected" : ""}>Completed</option>
                    </select>
                </td>
                <td>
                    ${renderRemarksList(folder.folderId, item)}
                </td>
            `;

            tr.querySelector(".folder-record-link")?.addEventListener("click", event => {
                event.preventDefault();
                openLinkedItem(item);
            });

            tr.querySelector(".folder-manual-status")?.addEventListener("change", event => {
                saveFolderItemField(folder.folderId, item, "manualStatus", event.target.value);
            });

            tr.querySelectorAll(".folder-remark-edit-icon").forEach(btn => {
                btn.addEventListener("click", () => {
                    openFolderRemarkModal(folder.folderId, item, Number(btn.dataset.remarkIndex || 0));
                });
            });

            tr.querySelectorAll(".folder-remark-add-icon").forEach(btn => {
                btn.addEventListener("click", () => {
                    openFolderRemarkModal(folder.folderId, item, null);
                });
            });

            tr.querySelector(".folder-view-more-notes-btn")?.addEventListener("click", () => {
                openFolderNotesListModal(folder.folderId, item);
            });

            folderRecordsBody.appendChild(tr);
        });
        renderFolderExtraTable(folder);
    }

    function renderFolders() {
        const folders = getFolders().map(normalizeFolder);
        folderList.innerHTML = "";

        folders.forEach(folder => {
            const li = document.createElement("li");
            li.className = "folder-item";
            li.dataset.folderId = String(folder.folderId);

            if (activeFolderId === folder.folderId) li.classList.add("active");

            li.innerHTML = `
                <div class="folder-item-main" style="--folder-accent: ${escapeHtml(folder.color || '#3b82f6')};">
                    <span class="folder-name"><i class="fas fa-folder folder-color-icon"></i><span>${escapeHtml(folder.folderName)}</span></span>
                    <div class="folder-item-actions">
                        <button class="folder-edit-btn" type="button" title="Edit"><i class="fas fa-pen"></i></button>
                        <button class="folder-delete-btn" type="button" title="Delete"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
            `;

            li.querySelector(".folder-edit-btn")?.addEventListener("click", e => {
                e.stopPropagation();
                openEditFolderModal(folder.folderId);
            });

            li.querySelector(".folder-delete-btn")?.addEventListener("click", e => {
                e.stopPropagation();
                openDeleteFolderModal(folder.folderId, folder.folderName);
            });

            li.addEventListener("click", () => {
                activeFolderId = folder.folderId;
                renderFolders();
                selectFolder(folder.folderId);
            });

            folderList.appendChild(li);
        });
    }

    function selectFolder(folderId) {
        const folders = getFolders().map(normalizeFolder);
        const folder = folders.find(f => f.folderId === folderId);
        if (!folder) return;

        activeFolderId = folderId;
        folderEmpty.style.display = "none";
        folderContent.style.display = "block";
        folderTitle.textContent = folder.folderName;
        folderDescription.textContent = folder.description || "";
        folderTitle.style.color = folder.color || "";
        renderFolderRecords(folder);
    }

    function deleteFolder(folderId) {
        const folders = getFolders()
            .map(normalizeFolder)
            .filter(folder => folder.folderId !== folderId);

        saveFolders(folders);

        if (activeFolderId === folderId) {
            activeFolderId = null;
            folderContent.style.display = "none";
            folderEmpty.style.display = "block";
        }

        renderFolders();
    }

    function openEditFolderModal(folderId) {
        const folder = getFolders().map(normalizeFolder).find(f => f.folderId === folderId);
        if (!folder) return;

        resetFolderModal();
        currentEditingFolderId = folderId;
        folderModalTitle.textContent = "Edit Folder";
        if (saveFolderBtn) saveFolderBtn.textContent = "Save Folder";

        folderNameInput.value = folder.folderName || "";
        folderDescriptionInput.value = folder.description || "";
        if (folderColorInput) folderColorInput.value = folder.color || FOLDER_PASTEL_COLORS[0];
        renderFolderColorPicker(folderColorInput?.value || FOLDER_PASTEL_COLORS[0]);
        selectedItems = Array.isArray(folder.items) ? folder.items.map(item => ({ ...item })) : [];
        renderSelectedItems();

        folderModal.classList.remove("hidden");
        folderNameInput.focus();
    }

    newFolderBtn?.addEventListener("click", openFolderModal);
    closeFolderModalBtn?.addEventListener("click", closeFolderModal);
    saveFolderBtn?.addEventListener("click", saveFolder);
    folderModal?.addEventListener("click", e => {
        if (e.target === folderModal) closeFolderModal();
    });

    folderSearchInput?.addEventListener("input", e => {
        renderSearchResults(e.target.value.trim());
    });

    closeDeleteFolderModalBtn?.addEventListener("click", closeDeleteFolderModal);
    cancelDeleteFolderBtn?.addEventListener("click", closeDeleteFolderModal);
    confirmDeleteFolderBtn?.addEventListener("click", () => {
        if (folderIdToDelete !== null) deleteFolder(folderIdToDelete);
        closeDeleteFolderModal();
    });

    deleteFolderModal?.addEventListener("click", e => {
        if (e.target === deleteFolderModal) closeDeleteFolderModal();
    });

    closeFolderNoteModalBtn?.addEventListener("click", closeFolderNoteModal);
    saveFolderNoteBtn?.addEventListener("click", saveFolderRemarkFromModal);
    deleteFolderNoteBtn?.addEventListener("click", deleteFolderRemarkFromModal);

    folderNoteModal?.addEventListener("click", e => {
        if (e.target === folderNoteModal) closeFolderNoteModal();
    });

    closeFolderNotesListModalBtn?.addEventListener("click", closeFolderNotesListModal);

    folderNotesListModal?.addEventListener("click", event => {
        if (event.target === folderNotesListModal) {
            closeFolderNotesListModal();
        }
    });

    window.openEditFolderModal = openEditFolderModal;

    renderSelectedItems();
    renderFolders();
});