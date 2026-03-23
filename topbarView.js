/**
 * File: apps/topbar/topbarView.js
 * Purpose: Manages the redesigned top search bar, OSLA alerts, and notification center.
 *
 * What this module does:
 * - Styles and wires the top search experience.
 * - Shows a live OSLA counter based on Sales Order EBS Ship Date.
 * - Opens a modal with OSLA Sales Orders and supports direct Sales Order opening.
 * - Shows a notification center that summarizes open tasks, reminders, Sales Orders, and Purchase Orders.
 * - Adds a template download button for a starter CSV import file.
 */

document.addEventListener("DOMContentLoaded", () => {
    const REMINDERS_KEY = "pm_home_reminders_v2";

    const searchInput = document.getElementById("global-search-input");
    const searchClearBtn = document.getElementById("global-search-clear-btn");
    const oslaBtn = document.getElementById("top-osla-btn");
    const oslaCount = document.getElementById("top-osla-count");
    const alertsBtn = document.getElementById("top-alerts-btn");
    const alertsCount = document.getElementById("top-alerts-count");

    const oslaModal = document.getElementById("top-osla-modal");
    const closeOslaModalBtn = document.getElementById("top-close-osla-modal-btn");
    const oslaSummary = document.getElementById("top-osla-summary");
    const oslaList = document.getElementById("top-osla-list");

    const alertsModal = document.getElementById("top-alerts-modal");
    const closeAlertsModalBtn = document.getElementById("top-close-alerts-modal-btn");
    const alertsSummary = document.getElementById("top-alerts-summary");
    const alertsList = document.getElementById("top-alerts-list");

    const downloadTemplateBtn = document.getElementById("download-template-btn");

    if (!oslaBtn || !alertsBtn || !oslaModal || !alertsModal) return;

    function escapeHtml(value) {
        const div = document.createElement("div");
        div.textContent = value ?? "";
        return div.innerHTML;
    }

    function parseLocalDate(value) {
        if (!value) return null;

        if (String(value).includes("T")) {
            const dateTime = new Date(value);
            return Number.isNaN(dateTime.getTime()) ? null : dateTime;
        }

        const [year, month, day] = String(value).split("-").map(Number);
        if (!year || !month || !day) return null;

        const date = new Date(year, month - 1, day);
        return Number.isNaN(date.getTime()) ? null : date;
    }

    function formatDate(value) {
        const date = parseLocalDate(value);
        if (!date) return "-";
        return date.toLocaleDateString([], {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    }

    function startOfToday() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return today;
    }

    function diffFromToday(value) {
        const today = startOfToday();
        const date = parseLocalDate(value);
        if (!date) return Number.POSITIVE_INFINITY;
        date.setHours(0, 0, 0, 0);
        return Math.round((date.getTime() - today.getTime()) / 86400000);
    }

    function getProjects() {
        if (typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getProjects === "function") {
            return ProjectsDB.getProjects();
        }
        return [];
    }

    function getTasks() {
        if (typeof TasksDB !== "undefined" && typeof TasksDB.getTasks === "function") {
            return TasksDB.getTasks();
        }

        try {
            return JSON.parse(localStorage.getItem("pm_tasks")) || [];
        } catch {
            return [];
        }
    }

    function getReminders() {
        try {
            const rows = JSON.parse(localStorage.getItem(REMINDERS_KEY)) || [];
            return Array.isArray(rows) ? rows : [];
        } catch {
            return [];
        }
    }

    function flattenSalesOrders() {
        const rows = [];
        getProjects().forEach(project => {
            (project.salesOrders || []).forEach(so => {
                rows.push({
                    projectId: project.projectId || "",
                    opportunityName: project.opportunityName || "",
                    soId: so.soId || "",
                    soNumber: so.soNumber || so.soId || "",
                    clientName: so.clientName || "",
                    ebsShipDate: so.ebsShipDate || "",
                    orderStatus: so.orderStatus || "",
                    sla: so.sla || (typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getSalesOrderSlaLabel === "function"
                        ? ProjectsDB.getSalesOrderSlaLabel(so.ebsShipDate || "")
                        : "No EBS Date")
                });
            });
        });
        return rows;
    }

    function flattenPurchaseOrders() {
        const rows = [];
        getProjects().forEach(project => {
            (project.salesOrders || []).forEach(so => {
                (so.purchaseOrders || []).forEach(po => {
                    rows.push({
                        projectId: project.projectId || "",
                        opportunityName: project.opportunityName || "",
                        soId: so.soId || "",
                        soNumber: so.soNumber || so.soId || "",
                        poId: po.poId || "",
                        vendorPO: po.vendorPO || po.poId || "",
                        vendorName: po.vendorName || "",
                        shipDate: po.shipDate || "",
                        poStatus: po.poStatus || ""
                    });
                });
            });
        });
        return rows;
    }

    function getOslaSalesOrders() {
        return flattenSalesOrders()
            .filter(so => {
                const diff = diffFromToday(so.ebsShipDate);
                return Number.isFinite(diff) && diff < 0;
            })
            .sort((a, b) => diffFromToday(a.ebsShipDate) - diffFromToday(b.ebsShipDate));
    }

    function isOpenSalesOrderStatus(status) {
        const normalized = String(status || "").toLowerCase();
        if (!normalized) return true;
        return !/closed|invoic/.test(normalized);
    }

    function isOpenPurchaseOrderStatus(status) {
        const normalized = String(status || "").toLowerCase();
        if (!normalized) return true;
        return !/shipped|delivered/.test(normalized);
    }

    function isNotInProductionStatus(status) {
        return !/in production/i.test(String(status || ""));
    }

    function makeReasonTag(label, tone = "info") {
        return `<span class="topbar-alert-tag topbar-alert-tag-${tone}">${escapeHtml(label)}</span>`;
    }

    function getNotificationItems() {
        const items = [];

        getTasks()
            .filter(task => !task.isDone)
            .sort((a, b) => String(a.dueDate || "9999-12-31").localeCompare(String(b.dueDate || "9999-12-31")))
            .forEach(task => {
                const dueDiff = diffFromToday(task.dueDate);
                const tags = [];
                if (Number.isFinite(dueDiff)) {
                    if (dueDiff < 0) tags.push({ label: `Overdue ${Math.abs(dueDiff)}d`, tone: "danger" });
                    else if (dueDiff <= 1) tags.push({ label: dueDiff === 0 ? "Due Today" : "Due Tomorrow", tone: "warning" });
                }

                items.push({
                    key: `task:${task.taskId}`,
                    title: task.taskName || "Untitled Task",
                    meta: `Task · Due: ${formatDate(task.dueDate)}${task.linkedProject ? ` · ${task.linkedProject}` : ""}`,
                    tags: tags.length ? tags : [{ label: "Open Task", tone: "info" }],
                    action() {
                        document.querySelectorAll(".tab-content").forEach(section => section.classList.remove("active"));
                        document.getElementById("tasks-view")?.classList.add("active");
                        document.querySelectorAll(".nav-item").forEach(item => {
                            item.classList.toggle("active", item.getAttribute("data-target") === "tasks-view");
                        });
                        window.openTaskModalById?.(task.taskId);
                    }
                });
            });

        getReminders()
            .sort((a, b) => new Date(a.dateTime || "9999-12-31") - new Date(b.dateTime || "9999-12-31"))
            .forEach(reminder => {
                const dueDiff = diffFromToday(reminder.dateTime);
                const tags = [];
                if (Number.isFinite(dueDiff)) {
                    if (dueDiff < 0) tags.push({ label: `Reminder Overdue`, tone: "danger" });
                    else if (dueDiff <= 1) tags.push({ label: dueDiff === 0 ? "Reminder Today" : "Reminder Tomorrow", tone: "warning" });
                }

                items.push({
                    key: `reminder:${reminder.id}`,
                    title: reminder.name || "Reminder",
                    meta: `Reminder · ${formatDate(reminder.dateTime)}${reminder.description ? ` · ${reminder.description}` : ""}`,
                    tags: tags.length ? tags : [{ label: "Open Reminder", tone: "info" }],
                    action() {
                        window.openHomeReminderById?.(reminder.id);
                    }
                });
            });

        flattenSalesOrders()
            .filter(so => isOpenSalesOrderStatus(so.orderStatus))
            .forEach(so => {
                const tags = [];
                const shipDiff = diffFromToday(so.ebsShipDate);

                if (isNotInProductionStatus(so.orderStatus)) {
                    tags.push({ label: `Status: ${so.orderStatus || "Not In Production"}`, tone: "info" });
                }

                if (Number.isFinite(shipDiff)) {
                    if (shipDiff < 0) {
                        tags.push({ label: so.sla || `OSLA ${Math.abs(shipDiff)} Days`, tone: "danger" });
                    } else if (shipDiff <= 1) {
                        tags.push({ label: shipDiff === 0 ? "EBS Ship Today" : "EBS Ship Tomorrow", tone: "warning" });
                    }
                }

                if (!tags.length) return;

                items.push({
                    key: `so:${so.soId}`,
                    title: so.soNumber || so.soId || "Sales Order",
                    meta: `Sales Order · Project: ${so.projectId || "-"} · Client: ${so.clientName || "-"} · EBS: ${formatDate(so.ebsShipDate)}`,
                    tags,
                    action() {
                        document.querySelectorAll(".tab-content").forEach(section => section.classList.remove("active"));
                        document.getElementById("projects-view")?.classList.add("active");
                        document.querySelectorAll(".nav-item").forEach(item => {
                            item.classList.toggle("active", item.getAttribute("data-target") === "projects-view");
                        });
                        window.openProjectSalesOrderFromCalendar?.(so.projectId, so.soId);
                    }
                });
            });

        flattenPurchaseOrders()
            .filter(po => isOpenPurchaseOrderStatus(po.poStatus))
            .forEach(po => {
                const tags = [];
                const shipDiff = diffFromToday(po.shipDate);

                if (isNotInProductionStatus(po.poStatus)) {
                    tags.push({ label: `Status: ${po.poStatus || "Not In Production"}`, tone: "info" });
                }

                if (Number.isFinite(shipDiff)) {
                    if (shipDiff < 0) {
                        tags.push({ label: "Ship Date Passed", tone: "danger" });
                    } else if (shipDiff <= 1) {
                        tags.push({ label: shipDiff === 0 ? "Ship Today" : "Ship Tomorrow", tone: "warning" });
                    }
                }

                if (!tags.length) return;

                items.push({
                    key: `po:${po.poId}`,
                    title: po.vendorPO || po.poId || "Purchase Order",
                    meta: `Purchase Order · Project: ${po.projectId || "-"} · Vendor: ${po.vendorName || "-"} · Ship: ${formatDate(po.shipDate)}`,
                    tags,
                    action() {
                        document.querySelectorAll(".tab-content").forEach(section => section.classList.remove("active"));
                        document.getElementById("projects-view")?.classList.add("active");
                        document.querySelectorAll(".nav-item").forEach(item => {
                            item.classList.toggle("active", item.getAttribute("data-target") === "projects-view");
                        });
                        window.openProjectPurchaseOrderFromCalendar?.(po.projectId, po.soId, po.poId);
                    }
                });
            });

        return items;
    }

    function renderOslaList() {
        const rows = getOslaSalesOrders();
        oslaCount.textContent = String(rows.length);
        oslaSummary.textContent = rows.length
            ? `${rows.length} Sales Order${rows.length === 1 ? "" : "s"} currently out of SLA.`
            : "No OSLA sales orders.";

        oslaList.innerHTML = rows.length
            ? rows.map(so => `
                <button type="button" class="topbar-alert-item" data-action="open-osla-so" data-project-id="${escapeHtml(so.projectId)}" data-so-id="${escapeHtml(so.soId)}">
                    <div class="topbar-alert-item-row">
                        <div class="topbar-alert-item-title">${escapeHtml(so.soNumber || so.soId || "Sales Order")}</div>
                        <div class="topbar-alert-tags">
                            ${makeReasonTag(so.sla || "OSLA", "danger")}
                        </div>
                    </div>
                    <div class="topbar-alert-item-meta">Project: ${escapeHtml(so.projectId || "-")} · Client: ${escapeHtml(so.clientName || "-")} · EBS Ship Date: ${escapeHtml(formatDate(so.ebsShipDate))}</div>
                </button>
            `).join("")
            : '<div class="empty-text">No OSLA sales orders.</div>';
    }

    function renderAlertsList() {
        const items = getNotificationItems();
        alertsCount.textContent = String(items.length);
        alertsSummary.textContent = items.length
            ? `${items.length} item${items.length === 1 ? "" : "s"} need attention.`
            : "Everything is clear.";

        alertsList.innerHTML = items.length
            ? items.map((item, index) => `
                <button type="button" class="topbar-alert-item" data-action="open-alert-item" data-index="${index}">
                    <div class="topbar-alert-item-row">
                        <div class="topbar-alert-item-title">${escapeHtml(item.title)}</div>
                        <div class="topbar-alert-tags">
                            ${item.tags.map(tag => makeReasonTag(tag.label, tag.tone)).join("")}
                        </div>
                    </div>
                    <div class="topbar-alert-item-meta">${escapeHtml(item.meta)}</div>
                </button>
            `).join("")
            : '<div class="empty-text">Everything is clear.</div>';

        alertsList.querySelectorAll("[data-action='open-alert-item']").forEach(button => {
            button.addEventListener("click", () => {
                const item = items[Number(button.dataset.index)];
                if (!item) return;
                closeAlertsModal();
                item.action?.();
            });
        });
    }

    function refreshTopBar() {
        renderOslaList();
        renderAlertsList();
    }

    function openOslaModal(autoOpen = false) {
        refreshTopBar();
        oslaModal.classList.remove("hidden");
        if (autoOpen && oslaSummary) {
            oslaSummary.textContent = `${getOslaSalesOrders().length} Sales Order${getOslaSalesOrders().length === 1 ? "" : "s"} currently out of SLA.`;
        }
    }

    function closeOslaModal() {
        oslaModal.classList.add("hidden");
    }

    function openAlertsModal() {
        refreshTopBar();
        alertsModal.classList.remove("hidden");
    }

    function closeAlertsModal() {
        alertsModal.classList.add("hidden");
    }

    function downloadTemplate() {
        if (window.DataTransferManager?.downloadTemplate) {
            window.DataTransferManager.downloadTemplate();
            return;
        }

        window.alert("Template download is still loading. Please try again.");
    }

    oslaBtn.addEventListener("click", () => openOslaModal(false));
    alertsBtn.addEventListener("click", openAlertsModal);
    closeOslaModalBtn?.addEventListener("click", closeOslaModal);
    closeAlertsModalBtn?.addEventListener("click", closeAlertsModal);

    oslaList.addEventListener("click", event => {
        const button = event.target.closest("[data-action='open-osla-so']");
        if (!button) return;
        closeOslaModal();
        document.querySelectorAll(".tab-content").forEach(section => section.classList.remove("active"));
        document.getElementById("projects-view")?.classList.add("active");
        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.toggle("active", item.getAttribute("data-target") === "projects-view");
        });
        window.openProjectSalesOrderFromCalendar?.(button.dataset.projectId, button.dataset.soId);
    });

    [oslaModal, alertsModal].forEach(modal => {
        modal?.addEventListener("click", event => {
            if (event.target !== modal) return;
            modal.classList.add("hidden");
        });
    });

    document.addEventListener("keydown", event => {
        if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
            event.preventDefault();
            searchInput?.focus();
            searchInput?.select();
        }

        if (event.key === "Escape") {
            if (document.activeElement === searchInput) {
                searchInput.value = "";
                searchInput.dispatchEvent(new Event("input", { bubbles: true }));
                searchInput.blur();
            }
            closeOslaModal();
            closeAlertsModal();
        }
    });

    searchClearBtn?.addEventListener("click", () => {
        if (!searchInput) return;
        searchInput.value = "";
        searchInput.dispatchEvent(new Event("input", { bubbles: true }));
        searchInput.focus();
    });

    downloadTemplateBtn?.addEventListener("click", downloadTemplate);

    document.addEventListener("pm:tasks-changed", refreshTopBar);
    document.addEventListener("pm:projects-changed", refreshTopBar);
    document.addEventListener("pm:home-data-changed", refreshTopBar);
    document.addEventListener("pm:viewchange", refreshTopBar);

    window.addEventListener("storage", event => {
        if (["pm_projects_v5", "pm_tasks", REMINDERS_KEY].includes(event.key)) {
            refreshTopBar();
        }
    });

    refreshTopBar();

    window.setInterval(refreshTopBar, 60000);

    window.setTimeout(() => {
        if (getOslaSalesOrders().length) {
            openOslaModal(true);
        }
    }, 350);
});
