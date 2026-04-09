/**
 * File: apps/home/homeView.js
 * Purpose: Renders and manages the Home dashboard widgets.
 *
 * What this module does:
 * - Stores Home-specific content in localStorage.
 * - Renders the 3x2 dashboard cards for reminders, POs, SLA risk, links, guidelines, and invoicing.
 * - Opens project-related sales orders and purchase orders directly from Home.
 * - Supports add, view, edit, and delete flows for reminders, links, and guidelines.
 */

document.addEventListener("DOMContentLoaded", () => {
    const REMINDERS_KEY = "pm_home_reminders_v2";
    const LINKS_KEY = "pm_home_links_v2";
    const GUIDELINES_KEY = "pm_home_guidelines_v1";

    // ------------------------------
    // Cached DOM references
    // ------------------------------
    const homeView = document.getElementById("home-view");
    const remindersList = document.getElementById("home-reminders-list");
    const pendingPoList = document.getElementById("home-pending-po-list");
    const slaRiskList = document.getElementById("home-sla-risk-list");
    const linksList = document.getElementById("home-links-list");
    const guidelinesList = document.getElementById("home-guidelines-list");
    const invoicingList = document.getElementById("home-invoicing-list");

    const addReminderBtn = document.getElementById("home-add-reminder-btn");
    const addLinkBtn = document.getElementById("home-add-link-btn");
    const addGuidelineBtn = document.getElementById("home-add-guideline-btn");

    const reminderModal = document.getElementById("home-reminder-modal");
    const reminderModalTitle = document.getElementById("home-reminder-modal-title");
    const closeReminderModalBtn = document.getElementById("home-close-reminder-modal-btn");
    const reminderNameInput = document.getElementById("home-reminder-name-input");
    const reminderDatetimeInput = document.getElementById("home-reminder-datetime-input");
    const reminderDescriptionInput = document.getElementById("home-reminder-description-input");
    const saveReminderBtn = document.getElementById("home-save-reminder-btn");

    const reminderViewModal = document.getElementById("home-reminder-view-modal");
    const closeReminderViewModalBtn = document.getElementById("home-close-reminder-view-modal-btn");
    const reminderViewName = document.getElementById("home-reminder-view-name");
    const reminderViewDescription = document.getElementById("home-reminder-view-description");
    const reminderViewEditBtn = document.getElementById("home-reminder-view-edit-btn");
    const reminderViewDeleteBtn = document.getElementById("home-reminder-view-delete-btn");

    const linkModal = document.getElementById("home-link-modal");
    const linkModalTitle = document.getElementById("home-link-modal-title");
    const closeLinkModalBtn = document.getElementById("home-close-link-modal-btn");
    const linkNameInput = document.getElementById("home-link-name-input");
    const linkUrlInput = document.getElementById("home-link-url-input");
    const saveLinkBtn = document.getElementById("home-save-link-btn");

    const guidelineModal = document.getElementById("home-guideline-modal");
    const guidelineModalTitle = document.getElementById("home-guideline-modal-title");
    const closeGuidelineModalBtn = document.getElementById("home-close-guideline-modal-btn");
    const guidelineNameInput = document.getElementById("home-guideline-name-input");
    const guidelineDescriptionInput = document.getElementById("home-guideline-description-input");
    const guidelineLinkRows = document.getElementById("home-guideline-link-rows");
    const addGuidelineLinkRowBtn = document.getElementById("home-add-guideline-link-row-btn");
    const guidelineAttachmentInput = document.getElementById("home-guideline-attachment-input");
    const guidelineAttachmentBtn = document.getElementById("home-guideline-attachment-btn");
    const guidelineAttachmentsList = document.getElementById("home-guideline-attachments-list");
    const saveGuidelineBtn = document.getElementById("home-save-guideline-btn");
    const deleteGuidelineBtn = document.getElementById("home-delete-guideline-btn");

    const guidelineViewModal = document.getElementById("home-guideline-view-modal");
    const closeGuidelineViewModalBtn = document.getElementById("home-close-guideline-view-modal-btn");
    const guidelineViewName = document.getElementById("home-guideline-view-name");
    const guidelineViewDescription = document.getElementById("home-guideline-view-description");
    const guidelineViewAttachments = document.getElementById("home-guideline-view-attachments");
    const guidelineViewLinks = document.getElementById("home-guideline-view-links");
    const guidelineViewEditBtn = document.getElementById("home-guideline-view-edit-btn");
    const guidelineViewDeleteBtn = document.getElementById("home-guideline-view-delete-btn");

    if (!homeView || !remindersList || !pendingPoList || !slaRiskList || !linksList || !guidelinesList || !invoicingList) return;

    let editingReminderId = null;
    let viewingReminderId = null;
    let editingLinkId = null;
    let editingGuidelineId = null;
    let viewingGuidelineId = null;
    let guidelineWorkingAttachments = [];
    let reminderTicker = null;

    // ------------------------------
    // Generic helpers
    // ------------------------------
    function escapeHtml(value) {
        const div = document.createElement("div");
        div.textContent = value ?? "";
        return div.innerHTML;
    }

    function makeId(prefix) {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function getActorName() {
        return typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function"
            ? PMUser.getDisplayName()
            : "Guest";
    }

    function formatDateTime(value) {
        if (!value) return "-";
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "-";
        return date.toLocaleString([], {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    }

    function parseLocalDate(value) {
        if (value == null || value === "") return null;

        if (value instanceof Date) {
            return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
        }

        if (typeof value === "number" && Number.isFinite(value)) {
            if (value > 20000 && value < 80000) {
                const excelEpoch = new Date(Date.UTC(1899, 11, 30));
                const dt = new Date(excelEpoch.getTime() + (value * 86400000));
                return Number.isNaN(dt.getTime()) ? null : dt;
            }
            const dt = new Date(value);
            return Number.isNaN(dt.getTime()) ? null : dt;
        }

        const raw = String(value).trim();
        if (!raw) return null;

        if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
            const [year, month, day] = raw.split("-").map(Number);
            const dt = new Date(year, month - 1, day);
            return Number.isNaN(dt.getTime()) ? null : dt;
        }

        if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(raw)) {
            const [month, day, year] = raw.split("/").map(Number);
            const dt = new Date(year, month - 1, day);
            return Number.isNaN(dt.getTime()) ? null : dt;
        }

        const dt = new Date(raw);
        return Number.isNaN(dt.getTime()) ? null : dt;
    }


    function showHomePopup(title, message) {
        const modal = document.getElementById('import-status-modal');
        const titleNode = document.getElementById('import-status-modal-title');
        const bodyNode = document.getElementById('import-status-modal-message');
        if (modal && titleNode && bodyNode) {
            titleNode.textContent = title || 'Reminder';
            bodyNode.textContent = message || '';
            modal.classList.remove('hidden');
            return;
        }
        window.alert(`${title || 'Reminder'}\n${message || ''}`);
    }

    function normalizeUrl(url) {
        const raw = String(url || "").trim();
        if (!raw) return "";
        if (/^https?:\/\//i.test(raw)) return raw;
        return `https://${raw}`;
    }

    function setViewActive(targetId) {
        document.querySelectorAll(".tab-content").forEach(section => section.classList.remove("active"));
        document.getElementById(targetId)?.classList.add("active");

        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.toggle("active", item.getAttribute("data-target") === targetId);
        });

        document.dispatchEvent(new CustomEvent("pm:viewchange", { detail: { targetId } }));
    }

    function readStore(key) {
        try {
            const value = JSON.parse(localStorage.getItem(key)) || [];
            return Array.isArray(value) ? value : [];
        } catch {
            return [];
        }
    }

    function writeStore(key, rows) {
        localStorage.setItem(key, JSON.stringify(Array.isArray(rows) ? rows : []));
    }

    function getReminders() { return readStore(REMINDERS_KEY); }
    function saveReminders(rows) {
        writeStore(REMINDERS_KEY, rows);
        document.dispatchEvent(new CustomEvent("pm:home-data-changed"));
    }
    function getLinks() { return readStore(LINKS_KEY); }
    function saveLinks(rows) { writeStore(LINKS_KEY, rows); }
    function getGuidelines() { return readStore(GUIDELINES_KEY); }
    function saveGuidelines(rows) { writeStore(GUIDELINES_KEY, rows); }

    // ------------------------------
    // Reminder modal and view state
    // ------------------------------
    function resetReminderModal() {
        editingReminderId = null;
        reminderModalTitle.textContent = "Add Reminder";
        saveReminderBtn.textContent = "Add";
        reminderNameInput.value = "";
        reminderDatetimeInput.value = "";
        reminderDescriptionInput.value = "";
    }

    function openReminderModal(reminder = null) {
        resetReminderModal();
        if (reminder) {
            editingReminderId = reminder.id;
            reminderModalTitle.textContent = "Edit Reminder";
            saveReminderBtn.textContent = "Save";
            reminderNameInput.value = reminder.name || "";
            reminderDatetimeInput.value = reminder.dateTime || "";
            reminderDescriptionInput.value = reminder.description || "";
        }
        reminderModal.classList.remove("hidden");
    }

    function closeReminderModal() {
        reminderModal.classList.add("hidden");
    }

    function openReminderView(reminder) {
        if (!reminder) return;
        viewingReminderId = reminder.id;
        reminderViewName.textContent = reminder.name || "Untitled Reminder";
        reminderViewDescription.textContent = reminder.description || "No description";
        reminderViewModal.classList.remove("hidden");
    }

    function closeReminderView() {
        viewingReminderId = null;
        reminderViewModal.classList.add("hidden");
    }

    // ------------------------------
    // Link modal state
    // ------------------------------
    function resetLinkModal() {
        editingLinkId = null;
        linkModalTitle.textContent = "Add Important Link";
        saveLinkBtn.textContent = "Add";
        linkNameInput.value = "";
        linkUrlInput.value = "";
    }

    function openLinkModal(link = null) {
        resetLinkModal();
        if (link) {
            editingLinkId = link.id;
            linkModalTitle.textContent = "Edit Important Link";
            saveLinkBtn.textContent = "Save";
            linkNameInput.value = link.name || "";
            linkUrlInput.value = link.url || "";
        }
        linkModal.classList.remove("hidden");
    }

    function closeLinkModal() {
        linkModal.classList.add("hidden");
    }

    // ------------------------------
    // Guideline modal and view state
    // ------------------------------
    function createGuidelineLinkRow(link = { name: "", url: "" }) {
        const row = document.createElement("div");
        row.className = "home-guideline-link-row";
        row.innerHTML = `
            <input type="text" class="home-guideline-link-name" placeholder="Link name" value="${escapeHtml(link.name || "")}">
            <input type="url" class="home-guideline-link-url" placeholder="https://example.com" value="${escapeHtml(link.url || "")}">
            <button type="button" class="home-guideline-link-remove" title="Remove Link"><i class="fas fa-trash"></i></button>
        `;
        row.querySelector(".home-guideline-link-remove")?.addEventListener("click", () => row.remove());
        guidelineLinkRows.appendChild(row);
    }

    function renderGuidelineAttachmentsEditor() {
        if (!guidelineAttachmentsList) return;

        if (!guidelineWorkingAttachments.length) {
            guidelineAttachmentsList.innerHTML = '<div class="empty-text">No attachments yet</div>';
            return;
        }

        guidelineAttachmentsList.innerHTML = guidelineWorkingAttachments.map((item, index) => `
            <div class="home-inline-list-item">
                <a class="home-attachment-link" href="${escapeHtml(item.dataUrl || "#")}" download="${escapeHtml(item.name || "attachment")}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name || "Attachment")}</a>
                <button type="button" class="home-inline-remove" data-action="remove-guideline-attachment" data-index="${index}" title="Delete Attachment"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    function resetGuidelineModal() {
        editingGuidelineId = null;
        guidelineWorkingAttachments = [];
        guidelineModalTitle.textContent = "Add Guideline";
        saveGuidelineBtn.textContent = "Add";
        deleteGuidelineBtn.classList.add("hidden");
        guidelineNameInput.value = "";
        guidelineDescriptionInput.value = "";
        guidelineLinkRows.innerHTML = "";
        createGuidelineLinkRow();
        renderGuidelineAttachmentsEditor();
    }

    function openGuidelineModal(guideline = null) {
        resetGuidelineModal();
        if (guideline) {
            editingGuidelineId = guideline.id;
            guidelineModalTitle.textContent = "Edit Guideline";
            saveGuidelineBtn.textContent = "Save";
            deleteGuidelineBtn.classList.remove("hidden");
            guidelineNameInput.value = guideline.name || "";
            guidelineDescriptionInput.value = guideline.description || "";
            guidelineWorkingAttachments = Array.isArray(guideline.attachments)
                ? guideline.attachments.map(item => ({ ...item }))
                : [];
            guidelineLinkRows.innerHTML = "";
            const links = Array.isArray(guideline.links) && guideline.links.length ? guideline.links : [{ name: "", url: "" }];
            links.forEach(createGuidelineLinkRow);
            renderGuidelineAttachmentsEditor();
        }
        guidelineModal.classList.remove("hidden");
    }

    function closeGuidelineModal() {
        guidelineModal.classList.add("hidden");
    }

    function openGuidelineView(guideline) {
        if (!guideline) return;
        viewingGuidelineId = guideline.id;
        guidelineViewName.textContent = guideline.name || "Untitled Guideline";
        guidelineViewDescription.textContent = guideline.description || "No guideline description";

        const attachments = Array.isArray(guideline.attachments) ? guideline.attachments : [];
        guidelineViewAttachments.innerHTML = attachments.length
            ? attachments.map(item => `
                <div class="home-inline-list-item">
                    <a class="home-attachment-link" href="${escapeHtml(item.dataUrl || "#")}" download="${escapeHtml(item.name || "attachment")}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.name || "Attachment")}</a>
                </div>
            `).join("")
            : '<div class="empty-text">No attachments</div>';

        const links = Array.isArray(guideline.links) ? guideline.links.filter(item => item.name || item.url) : [];
        guidelineViewLinks.innerHTML = links.length
            ? links.map(link => `
                <div class="home-inline-list-item">
                    <a class="home-guideline-link-anchor" href="${escapeHtml(normalizeUrl(link.url || ""))}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.name || link.url || "Link")}</a>
                </div>
            `).join("")
            : '<div class="empty-text">No links</div>';

        guidelineViewModal.classList.remove("hidden");
    }

    function closeGuidelineView() {
        viewingGuidelineId = null;
        guidelineViewModal.classList.add("hidden");
    }

    // ------------------------------
    // Reminder persistence and UI
    // ------------------------------
    async function requestReminderPermissionIfNeeded() {
        if (!("Notification" in window)) return;
        if (Notification.permission === "default") {
            try {
                await Notification.requestPermission();
            } catch {
                // Ignore notification permission errors.
            }
        }
    }

    function upsertReminder() {
        const name = reminderNameInput.value.trim();
        const dateTime = reminderDatetimeInput.value;
        const description = reminderDescriptionInput.value.trim();

        if (!name) {
            showHomePopup("Reminder", "Please enter the reminder item name.");
            reminderNameInput.focus();
            return;
        }

        if (!dateTime) {
            showHomePopup("Reminder", "Please select the reminder date and time.");
            reminderDatetimeInput.focus();
            return;
        }

        const reminders = getReminders();
        const payload = {
            id: editingReminderId || makeId("reminder"),
            name,
            dateTime,
            description,
            createdBy: editingReminderId ? (reminders.find(item => item.id === editingReminderId)?.createdBy || getActorName()) : getActorName(),
            updatedBy: getActorName(),
            notifiedAt: editingReminderId
                ? (reminders.find(item => item.id === editingReminderId)?.notifiedAt || "")
                : ""
        };

        const nextRows = editingReminderId
            ? reminders.map(item => item.id === editingReminderId ? payload : item)
            : [payload, ...reminders];

        saveReminders(nextRows);
        renderReminders();
        scheduleReminderChecks();
        closeReminderModal();
        requestReminderPermissionIfNeeded();
    }

    function deleteReminder(reminderId) {
        const nextRows = getReminders().filter(item => item.id !== reminderId);
        saveReminders(nextRows);
        renderReminders();
    }

    function renderReminders() {
        const reminders = getReminders().sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
        if (!reminders.length) {
            remindersList.innerHTML = '<div class="empty-text">No reminders yet</div>';
            return;
        }

        remindersList.innerHTML = reminders.map(reminder => `
            <div class="home-list-row" data-reminder-id="${escapeHtml(reminder.id)}">
                <div class="home-cell-title-stack">
                    <div class="home-cell-title">${escapeHtml(reminder.name || "Untitled Reminder")}</div>
                    <div class="home-cell-subtext">${escapeHtml(formatDateTime(reminder.dateTime))}</div>
                </div>
                <div class="home-actions">
                    <button class="home-action-btn" type="button" data-action="view-reminder" data-reminder-id="${escapeHtml(reminder.id)}" title="View Reminder"><i class="fas fa-eye"></i></button>
                    <button class="home-action-btn" type="button" data-action="delete-reminder" data-reminder-id="${escapeHtml(reminder.id)}" title="Delete Reminder"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join("");
    }

    function notifyReminder(reminder) {
        const reminders = getReminders();
        const index = reminders.findIndex(item => item.id === reminder.id);
        if (index === -1 || reminders[index].notifiedAt) return;

        const title = reminder.name || "Reminder";
        const body = reminder.description || `Scheduled for ${formatDateTime(reminder.dateTime)}`;

        if ("Notification" in window && Notification.permission === "granted") {
            new Notification(title, { body });
        } else {
            showHomePopup(title, body);
        }

        reminders[index].notifiedAt = new Date().toISOString();
        saveReminders(reminders);
        renderReminders();
    }

    function scheduleReminderChecks() {
        if (reminderTicker) window.clearInterval(reminderTicker);
        reminderTicker = window.setInterval(() => {
            const now = Date.now();
            getReminders().forEach(reminder => {
                const reminderTime = new Date(reminder.dateTime).getTime();
                if (!Number.isNaN(reminderTime) && now >= reminderTime) notifyReminder(reminder);
            });
        }, 30000);
    }

    // ------------------------------
    // Important links persistence and UI
    // ------------------------------
    function upsertLink() {
        const name = linkNameInput.value.trim();
        const url = normalizeUrl(linkUrlInput.value.trim());

        if (!name) {
            window.alert("Please enter the link name.");
            linkNameInput.focus();
            return;
        }

        if (!url) {
            window.alert("Please enter the link URL.");
            linkUrlInput.focus();
            return;
        }

        let parsedUrl;
        try {
            parsedUrl = new URL(url);
        } catch {
            window.alert("Please enter a valid URL.");
            linkUrlInput.focus();
            return;
        }

        const links = getLinks();
        const existing = links.find(item => item.id === editingLinkId);
        const payload = { id: editingLinkId || makeId("link"), name, url: parsedUrl.toString(), createdBy: existing?.createdBy || getActorName(), updatedBy: getActorName() };
        const nextRows = editingLinkId
            ? links.map(item => item.id === editingLinkId ? payload : item)
            : [payload, ...links];

        saveLinks(nextRows);
        renderLinks();
        closeLinkModal();
    }

    function deleteLink(linkId) {
        saveLinks(getLinks().filter(item => item.id !== linkId));
        renderLinks();
    }

    function renderLinks() {
        const links = getLinks();
        if (!links.length) {
            linksList.innerHTML = '<div class="empty-text">No important links yet</div>';
            return;
        }

        linksList.innerHTML = links.map(link => `
            <div class="home-list-row" data-link-id="${escapeHtml(link.id)}">
                <a class="home-link-anchor" href="${escapeHtml(link.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link.name || link.url || "Untitled Link")}</a>
                <div class="home-actions">
                    <button class="home-action-btn" type="button" data-action="edit-link" data-link-id="${escapeHtml(link.id)}" title="Edit Link"><i class="fas fa-pen"></i></button>
                    <button class="home-action-btn" type="button" data-action="delete-link" data-link-id="${escapeHtml(link.id)}" title="Delete Link"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join("");
    }

    // ------------------------------
    // Guidelines persistence and UI
    // ------------------------------
    function collectGuidelineLinks() {
        return Array.from(guidelineLinkRows.querySelectorAll(".home-guideline-link-row")).map(row => ({
            name: row.querySelector(".home-guideline-link-name")?.value.trim() || "",
            url: row.querySelector(".home-guideline-link-url")?.value.trim() || ""
        })).filter(item => item.name || item.url).map(item => ({
            name: item.name,
            url: normalizeUrl(item.url)
        }));
    }

    function upsertGuideline() {
        const name = guidelineNameInput.value.trim();
        const description = guidelineDescriptionInput.value.trim();
        const links = collectGuidelineLinks();

        if (!name) {
            window.alert("Please enter the guideline name.");
            guidelineNameInput.focus();
            return;
        }

        const guidelines = getGuidelines();
        const existing = guidelines.find(item => item.id === editingGuidelineId);
        const payload = {
            id: editingGuidelineId || makeId("guideline"),
            name,
            description,
            links,
            attachments: guidelineWorkingAttachments.map(item => ({ ...item })),
            createdBy: existing?.createdBy || getActorName(),
            updatedBy: getActorName()
        };

        const nextRows = editingGuidelineId
            ? guidelines.map(item => item.id === editingGuidelineId ? payload : item)
            : [payload, ...guidelines];

        saveGuidelines(nextRows);
        renderGuidelines();
        closeGuidelineModal();
    }

    function deleteGuideline(guidelineId) {
        saveGuidelines(getGuidelines().filter(item => item.id !== guidelineId));
        renderGuidelines();
    }

    function renderGuidelines() {
        const guidelines = getGuidelines();
        if (!guidelines.length) {
            guidelinesList.innerHTML = '<div class="empty-text">No guidelines yet</div>';
            return;
        }

        guidelinesList.innerHTML = guidelines.map(item => `
            <div class="home-list-row" data-guideline-id="${escapeHtml(item.id)}">
                <div class="home-cell-title">${escapeHtml(item.name || "Untitled Guideline")}</div>
                <div class="home-actions">
                    <button class="home-action-btn" type="button" data-action="view-guideline" data-guideline-id="${escapeHtml(item.id)}" title="View Guideline"><i class="fas fa-eye"></i></button>
                    <button class="home-action-btn" type="button" data-action="delete-guideline" data-guideline-id="${escapeHtml(item.id)}" title="Delete Guideline"><i class="fas fa-trash"></i></button>
                </div>
            </div>
        `).join("");
    }

    // ------------------------------
    // Project and order extraction
    // ------------------------------
    function getProjects() {
        try {
            if (typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getProjects === "function") {
                const dbRows = ProjectsDB.getProjects();
                if (Array.isArray(dbRows)) return dbRows;
            }
        } catch (error) {}

        try {
            const rawRows = JSON.parse(localStorage.getItem("pm_projects_v5") || "[]");
            return Array.isArray(rawRows) ? rawRows : [];
        } catch (error) {
            return [];
        }
    }

    function getSalesOrdersForProject(project) {
        if (!project || typeof project !== "object") return [];
        const candidates = [
            project.salesOrders,
            project.salesorders,
            project.sales_orders
        ];
        for (const value of candidates) {
            if (Array.isArray(value)) return value;
        }
        return [];
    }

    function getPurchaseOrdersForSalesOrder(so) {
        if (!so || typeof so !== "object") return [];
        const candidates = [
            so.purchaseOrders,
            so.purchaseorders,
            so.purchase_orders
        ];
        for (const value of candidates) {
            if (Array.isArray(value)) return value;
        }
        return [];
    }

    function firstNonEmpty(...values) {
        for (const value of values) {
            if (value === 0 || value === false) return value;
            if (value == null) continue;
            const text = String(value).trim();
            if (text) return value;
        }
        return "";
    }

    function normalizeStatusKey(value) {
        return String(value ?? "")
            .normalize("NFKC")
            .replace(/[\u00A0\s]+/g, " ")
            .trim()
            .toLowerCase();
    }

    function compactStatusKey(value) {
        return normalizeStatusKey(value).replace(/[^a-z0-9]+/g, "");
    }

    function flattenPurchaseOrders() {
        const rows = [];
        getProjects().forEach(project => {
            getSalesOrdersForProject(project).forEach(so => {
                getPurchaseOrdersForSalesOrder(so).forEach(po => {
                    rows.push({
                        projectId: firstNonEmpty(project.projectId, project.id, project.projectID),
                        opportunityName: firstNonEmpty(project.opportunityName, project.projectName, project.name),
                        soId: firstNonEmpty(so.soId, so.id, so.soID),
                        soNumber: firstNonEmpty(so.soNumber, so.salesOrderNumber, so.orderNumber, so.soId, so.id),
                        poId: firstNonEmpty(po.poId, po.id, po.poID),
                        vendorPO: firstNonEmpty(po.vendorPO, po.vendorPo, po.poNumber, po.poId, po.id),
                        vendorName: firstNonEmpty(po.vendorName, po.vendor, po.supplierName),
                        shipDate: firstNonEmpty(po.shipDate, po.shipdate, po.targetShipDate),
                        poStatus: firstNonEmpty(po.poStatus, po.status, po.purchaseOrderStatus)
                    });
                });
            });
        });
        return rows;
    }

    function flattenSalesOrders() {
        const rows = [];
        getProjects().forEach(project => {
            getSalesOrdersForProject(project).forEach(so => {
                const ebsShipDate = firstNonEmpty(
                    so.ebsShipDate,
                    so["EBS Ship Date"],
                    so.ebsdate,
                    so.shipDate,
                    so.targetShipDate
                );

                const orderStatus = firstNonEmpty(
                    so.orderStatus,
                    so["SO Status"],
                    so.status,
                    so.salesOrderStatus,
                    so.soStatus,
                    so.salesorderstatus
                );

                const invoiceDate = firstNonEmpty(
                    so.invoiceDate,
                    so["SO Invoice Date"],
                    so.invoicedDate
                );

                const invoiceNumber = firstNonEmpty(
                    so.invoiceNumber,
                    so["SO Invoice Number"],
                    so.invoiceNo,
                    so["invoice#"]
                );

                let sla = firstNonEmpty(
                    so.sla,
                    so.SLA,
                    so["SO SLA"]
                );

                if (!sla && typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getSalesOrderSlaLabel === "function") {
                    sla = ProjectsDB.getSalesOrderSlaLabel(ebsShipDate || "");
                }

                rows.push({
                    projectId: firstNonEmpty(project.projectId, project.id, project.projectID),
                    opportunityName: firstNonEmpty(project.opportunityName, project.projectName, project.name),
                    soId: firstNonEmpty(so.soId, so.id, so.soID),
                    soNumber: firstNonEmpty(so.soNumber, so.salesOrderNumber, so.orderNumber, so.soId, so.id),
                    clientName: firstNonEmpty(so.clientName, so.customerName, so.client),
                    ebsShipDate,
                    orderStatus,
                    invoiceDate,
                    invoiceNumber,
                    sla
                });
            });
        });
        return rows;
    }

    function getPendingPurchaseOrders() {
        return flattenPurchaseOrders()
            .filter(po => /pending/i.test(String(po.poStatus || "")))
            .sort((a, b) => new Date(a.shipDate || "9999-12-31") - new Date(b.shipDate || "9999-12-31"));
    }

    function getSlaRiskSalesOrders() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        return flattenSalesOrders()
            .map(so => {
                const ebsDate = parseLocalDate(so.ebsShipDate);
                if (!ebsDate) return null;
                ebsDate.setHours(0, 0, 0, 0);

                if (ebsDate.getTime() >= today.getTime()) return null;

                let label = String(so.sla || "").trim();
                if (!/^osla\s+\d+/i.test(label)) {
                    const diffDays = Math.floor((today.getTime() - ebsDate.getTime()) / 86400000);
                    label = `OSLA ${diffDays} ${diffDays === 1 ? "Day" : "Days"}`;
                }

                return {
                    ...so,
                    status: { label, tone: "danger" }
                };
            })
            .filter(Boolean)
            .sort((a, b) => {
                const aDate = parseLocalDate(a.ebsShipDate);
                const bDate = parseLocalDate(b.ebsShipDate);
                return (aDate ? aDate.getTime() : Number.MAX_SAFE_INTEGER) - (bDate ? bDate.getTime() : Number.MAX_SAFE_INTEGER);
            });
    }

    function getInvoicingSalesOrders() {
        const invoicingStatuses = new Set([
            "preparinginvoicepacket",
            "pendinginvoiceapproval",
            "forreleasing"
        ]);

        return flattenSalesOrders()
            .filter(so => {
                const rawStatus = String(so.orderStatus || "");
                const key = compactStatusKey(rawStatus);
                const loose = normalizeStatusKey(rawStatus);

                return invoicingStatuses.has(key)
                    || loose === "preparing invoice packet"
                    || loose === "pending invoice approval"
                    || loose === "for releasing";
            })
            .sort((a, b) => {
                const aDate = parseLocalDate(a.invoiceDate) || parseLocalDate(a.ebsShipDate);
                const bDate = parseLocalDate(b.invoiceDate) || parseLocalDate(b.ebsShipDate);
                return (aDate ? aDate.getTime() : Number.MAX_SAFE_INTEGER) - (bDate ? bDate.getTime() : Number.MAX_SAFE_INTEGER);
            });
    }

    function renderPendingPurchaseOrders() {
        const rows = getPendingPurchaseOrders();
        if (!rows.length) {
            pendingPoList.innerHTML = '<div class="empty-text">No pending purchase orders</div>';
            return;
        }

        pendingPoList.innerHTML = rows.map(po => `
            <button type="button" class="home-click-item" data-action="open-po" data-project-id="${escapeHtml(po.projectId)}" data-so-id="${escapeHtml(po.soId)}" data-po-id="${escapeHtml(po.poId)}">
                <div class="home-click-item-main">
                    <span class="home-click-item-title">${escapeHtml(po.vendorPO || po.poId || "PO")}</span>
                    <span class="home-badge home-badge-warning">${escapeHtml(po.poStatus || "Pending")}</span>
                </div>
                <div class="home-click-item-meta">Project: ${escapeHtml(po.projectId || "-")} · SO: ${escapeHtml(po.soNumber || "-")} · Vendor: ${escapeHtml(po.vendorName || "-")}</div>
            </button>
        `).join("");
    }

    function renderSlaRiskSalesOrders() {
        const rows = getSlaRiskSalesOrders();
        if (!rows.length) {
            slaRiskList.innerHTML = '<div class="empty-text">No SLA risks found</div>';
            return;
        }

        slaRiskList.innerHTML = rows.map(so => `
            <button type="button" class="home-click-item" data-action="open-so" data-project-id="${escapeHtml(so.projectId)}" data-so-id="${escapeHtml(so.soId)}">
                <div class="home-click-item-main">
                    <span class="home-click-item-title">${escapeHtml(so.soNumber || so.soId || "Sales Order")}</span>
                    <span class="home-badge ${so.status.tone === "danger" ? "home-badge-danger" : "home-badge-warning"}">${escapeHtml(so.status.label)}</span>
                </div>
                <div class="home-click-item-meta">Project: ${escapeHtml(so.projectId || "-")} · Client: ${escapeHtml(so.clientName || "-")} · EBS Ship Date: ${escapeHtml(formatDateTime(so.ebsShipDate).replace(",", ""))}</div>
            </button>
        `).join("");
    }

    function renderInvoicingSalesOrders() {
        const rows = getInvoicingSalesOrders();
        if (!rows.length) {
            invoicingList.innerHTML = '<div class="empty-text">No invoicing sales orders found</div>';
            return;
        }

        invoicingList.innerHTML = rows.map(so => `
            <button type="button" class="home-click-item" data-action="open-invoice-so" data-project-id="${escapeHtml(so.projectId)}" data-so-id="${escapeHtml(so.soId)}">
                <div class="home-click-item-main">
                    <span class="home-click-item-title">${escapeHtml(so.soNumber || so.soId || "Sales Order")}</span>
                    <span class="home-badge home-badge-info">${escapeHtml(so.orderStatus || "Invoicing")}</span>
                </div>
                <div class="home-click-item-meta">Project: ${escapeHtml(so.projectId || "-")} · Client: ${escapeHtml(so.clientName || "-")} · Invoice #: ${escapeHtml(so.invoiceNumber || "-")}</div>
            </button>
        `).join("");
    }

    function renderDashboard() {
        renderReminders();
        renderLinks();
        renderGuidelines();
        renderPendingPurchaseOrders();
        renderSlaRiskSalesOrders();
        renderInvoicingSalesOrders();
    }

    // ------------------------------
    // Click actions for dashboard items
    // ------------------------------
    remindersList.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;

        const reminderId = button.dataset.reminderId;
        const reminder = getReminders().find(item => item.id === reminderId);
        if (!reminder) return;

        if (button.dataset.action === "view-reminder") openReminderView(reminder);
        if (button.dataset.action === "delete-reminder") deleteReminder(reminderId);
    });

    linksList.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const linkId = button.dataset.linkId;
        const link = getLinks().find(item => item.id === linkId);
        if (!link) return;
        if (button.dataset.action === "edit-link") openLinkModal(link);
        if (button.dataset.action === "delete-link") deleteLink(linkId);
    });

    guidelinesList.addEventListener("click", event => {
        const button = event.target.closest("button[data-action]");
        if (!button) return;
        const guidelineId = button.dataset.guidelineId;
        const guideline = getGuidelines().find(item => item.id === guidelineId);
        if (!guideline) return;
        if (button.dataset.action === "view-guideline") openGuidelineView(guideline);
        if (button.dataset.action === "delete-guideline") deleteGuideline(guidelineId);
    });

    guidelineAttachmentsList?.addEventListener("click", event => {
        const button = event.target.closest("button[data-action='remove-guideline-attachment']");
        if (!button) return;
        const index = Number(button.dataset.index);
        if (Number.isNaN(index)) return;
        guidelineWorkingAttachments.splice(index, 1);
        renderGuidelineAttachmentsEditor();
    });

    pendingPoList.addEventListener("click", event => {
        const button = event.target.closest("[data-action='open-po']");
        if (!button) return;
        window.openProjectPurchaseOrderFromCalendar?.(button.dataset.projectId, button.dataset.soId, button.dataset.poId);
    });

    slaRiskList.addEventListener("click", event => {
        const button = event.target.closest("[data-action='open-so']");
        if (!button) return;
        window.openProjectSalesOrderFromCalendar?.(button.dataset.projectId, button.dataset.soId);
    });

    invoicingList.addEventListener("click", event => {
        const button = event.target.closest("[data-action='open-invoice-so']");
        if (!button) return;
        window.openProjectSalesOrderFromCalendar?.(button.dataset.projectId, button.dataset.soId);
    });

    // ------------------------------
    // Modal and button wiring
    // ------------------------------
    addReminderBtn?.addEventListener("click", () => openReminderModal());
    closeReminderModalBtn?.addEventListener("click", closeReminderModal);
    saveReminderBtn?.addEventListener("click", upsertReminder);

    closeReminderViewModalBtn?.addEventListener("click", closeReminderView);
    reminderViewEditBtn?.addEventListener("click", () => {
        const reminder = getReminders().find(item => item.id === viewingReminderId);
        closeReminderView();
        if (reminder) openReminderModal(reminder);
    });
    reminderViewDeleteBtn?.addEventListener("click", () => {
        if (!viewingReminderId) return;
        deleteReminder(viewingReminderId);
        closeReminderView();
    });

    addLinkBtn?.addEventListener("click", () => openLinkModal());
    closeLinkModalBtn?.addEventListener("click", closeLinkModal);
    saveLinkBtn?.addEventListener("click", upsertLink);

    addGuidelineBtn?.addEventListener("click", () => openGuidelineModal());
    closeGuidelineModalBtn?.addEventListener("click", closeGuidelineModal);
    addGuidelineLinkRowBtn?.addEventListener("click", () => createGuidelineLinkRow());
    saveGuidelineBtn?.addEventListener("click", upsertGuideline);
    deleteGuidelineBtn?.addEventListener("click", () => {
        if (!editingGuidelineId) return;
        deleteGuideline(editingGuidelineId);
        closeGuidelineModal();
    });

    guidelineAttachmentBtn?.addEventListener("click", () => guidelineAttachmentInput?.click());
    guidelineAttachmentInput?.addEventListener("change", event => {
        const file = event.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = loadEvent => {
            guidelineWorkingAttachments.unshift({
                id: makeId("guideline-attachment"),
                name: file.name,
                dataUrl: loadEvent.target?.result || "",
                fileType: file.type || "",
                fileSize: file.size || 0,
                uploadedBy: getActorName(),
                createdAt: new Date().toISOString()
            });
            renderGuidelineAttachmentsEditor();
            guidelineAttachmentInput.value = "";
        };
        reader.readAsDataURL(file);
    });

    closeGuidelineViewModalBtn?.addEventListener("click", closeGuidelineView);
    guidelineViewEditBtn?.addEventListener("click", () => {
        const guideline = getGuidelines().find(item => item.id === viewingGuidelineId);
        closeGuidelineView();
        if (guideline) openGuidelineModal(guideline);
    });
    guidelineViewDeleteBtn?.addEventListener("click", () => {
        if (!viewingGuidelineId) return;
        deleteGuideline(viewingGuidelineId);
        closeGuidelineView();
    });

    [reminderModal, reminderViewModal, linkModal, guidelineModal, guidelineViewModal].forEach(modal => {
        modal?.addEventListener("click", event => {
            if (event.target !== modal) return;
            modal.classList.add("hidden");
        });
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;
        closeReminderModal();
        closeReminderView();
        closeLinkModal();
        closeGuidelineModal();
        closeGuidelineView();
    });

    // ------------------------------
    // Refresh hooks so Home stays in sync
    // ------------------------------
    document.addEventListener("pm:viewchange", event => {
        if (event.detail?.targetId === "home-view") renderDashboard();
    });

    window.addEventListener("storage", event => {
        if ([REMINDERS_KEY, LINKS_KEY, GUIDELINES_KEY, "pm_projects_v5"].includes(event.key)) {
            renderDashboard();
        }
    });

    document.addEventListener("pm:projects-changed", () => window.setTimeout(renderDashboard, 0));
    document.addEventListener("pm:home-data-changed", () => window.setTimeout(renderDashboard, 0));
    window.addEventListener("focus", renderDashboard);
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") renderDashboard();
    });

    let homeRefreshTicker = null;
    function startHomeRefreshTicker() {
        if (homeRefreshTicker) window.clearInterval(homeRefreshTicker);
        homeRefreshTicker = window.setInterval(() => {
            if (document.getElementById("home-view")?.classList.contains("active")) {
                renderDashboard();
            }
        }, 3000);
    }

    window.refreshHomeDashboard = renderDashboard;
    window.openHomeReminderById = function(reminderId) {
        const reminder = getReminders().find(item => item.id === reminderId);
        if (!reminder) return;
        setViewActive("home-view");
        openReminderView(reminder);
    };

    // Initial render
    renderDashboard();
    scheduleReminderChecks();
    startHomeRefreshTicker();
});
