/**
 * File: apps/projects/projectsCRUD.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

document.addEventListener("DOMContentLoaded", () => {
    const projectsList = document.getElementById("projects-list");
    const projectsEmptyState = document.getElementById("projects-empty-state");
    const newProjectBtn = document.getElementById("new-project-btn");
    const projectsSearchInput = document.getElementById("projects-search-input");
    const globalSearchInput = document.getElementById("global-search-input");
const projectFilterShowAll = document.getElementById("project-filter-show-all");
    const projectFilterInvoiced = document.getElementById("project-filter-invoiced");
    const projectFilterPrebill = document.getElementById("project-filter-prebill");
const projectFilterOpportunity = document.getElementById("project-filter-opportunity");
const projectFilterClientName = document.getElementById("project-filter-client-name");
const projectFilterClientAccount = document.getElementById("project-filter-client-account");
const projectFilterSalesPerson = document.getElementById("project-filter-sales-person");
const projectFilterPsa = document.getElementById("project-filter-psa");

    const projectModal = document.getElementById("project-modal");
    const closeProjectModalBtn = document.getElementById("close-project-modal");
    const saveProjectBtn = document.getElementById("save-project-btn");
    const deleteProjectBtn = document.getElementById("delete-project-btn");
    const projectModalTitle = document.getElementById("project-modal-title");

    const projectIdInput = document.getElementById("project-id-input");
    const projectOpportunityNameInput = document.getElementById("project-opportunity-name-input");
    const projectPriorityInput = document.getElementById("project-priority-input");
    const projectOrderTypeInput = document.getElementById("project-order-type-input");
    const projectOrderDateInput = document.getElementById("project-order-date-input");
    const projectOrderStatusInput = document.getElementById("project-order-status-input");
    const projectCustomFieldsContainer = document.getElementById("project-custom-fields-container");
    const salesOrderCustomFieldsContainer = document.getElementById("sales-order-custom-fields-container");
    const purchaseOrderCustomFieldsContainer = document.getElementById("purchase-order-custom-fields-container");


    const projectTotalEbsSubtotalDisplay = document.getElementById("project-total-ebs-subtotal-display");
    const projectTotalFreightChargeDisplay = document.getElementById("project-total-freight-charge-display");
    const projectAverageMarginDisplay = document.getElementById("project-average-margin-display");
    const projectTotalCogsDisplay = document.getElementById("project-total-cogs-display");

    const projectSalesOrdersBody = document.getElementById("project-sales-orders-body");
    const projectSalesOrdersEmpty = document.getElementById("project-sales-orders-empty");

    const projectNotesBtn = document.getElementById("project-notes-btn");
    const projectAttachmentBtn = document.getElementById("project-attachment-btn");
    const projectHistoryBtn = document.getElementById("project-history-btn");
    const projectManualActivityBtn = document.getElementById("project-manual-activity-btn");
    const addSalesOrderBtn = document.getElementById("add-sales-order-btn");

    const salesOrderModal = document.getElementById("sales-order-modal");
    const closeSalesOrderModalBtn = document.getElementById("close-sales-order-modal");
    const saveSalesOrderBtn = document.getElementById("save-sales-order-btn");
    const deleteSalesOrderBtn = document.getElementById("delete-sales-order-btn");
    const salesOrderModalTitle = document.getElementById("sales-order-modal-title");

    const soNumberInput = document.getElementById("sales-order-number-input");
    const soPrebillInput = document.getElementById("sales-order-prebill-input");
    const soSalesPersonInput = document.getElementById("sales-order-sales-person-input");
const soStatusInput = document.getElementById("sales-order-status-input");
    const soPsaNameInput = document.getElementById("sales-order-psa-name-input");
    const soEbsShipDateInput = document.getElementById("sales-order-ebs-ship-date-input");
    const soInHandsDateInput = document.getElementById("sales-order-in-hands-date-input");
    const soSlaDisplay = document.getElementById("sales-order-sla-display");
    const soDesiredFreightMarginInput = document.getElementById("sales-order-desired-freight-margin-input");
    const soInvoiceDateInput = document.getElementById("sales-order-invoice-date-input");
    const soInvoiceNumberInput = document.getElementById("sales-order-invoice-number-input");

    const soClientNameInput = document.getElementById("sales-order-client-name-input");
    const soClientAccountInput = document.getElementById("sales-order-client-account-input");
    const soClientEmailInput = document.getElementById("sales-order-client-email-input");
    const soClientPoInput = document.getElementById("sales-order-client-po-input");
    const soMppoInput = document.getElementById("sales-order-mppo-input");

    const soEbsSubTotalInput = document.getElementById("sales-order-ebs-subtotal-input");
    const soFreightChargeInput = document.getElementById("sales-order-freight-charge-input");
    const soOtherRevenueInput = document.getElementById("sales-order-other-revenue-input");
    const soTotalRevenueDisplay = document.getElementById("sales-order-total-revenue-display");

    const soTotalVendorPoCostDisplay = document.getElementById("sales-order-total-vendor-po-cost-display");
    const soTotalFreightEstimateDisplay = document.getElementById("sales-order-total-freight-estimate-display");
    const soTotalRoyaltyDisplay = document.getElementById("sales-order-total-royalty-display");
    const soTotalRebateDisplay = document.getElementById("sales-order-total-rebate-display");
    const soTotalArtChargeDisplay = document.getElementById("sales-order-total-art-charge-display");
    const soTotalVasChargeDisplay = document.getElementById("sales-order-total-vas-charge-display");
    const soTotalOtherChargeDisplay = document.getElementById("sales-order-total-other-charge-display");

    const getFieldLabel = (scope, key, fallback) =>
        window.PMSettings?.getFieldLabel?.(scope, key) || fallback || key;
    const soTotalCogsDisplay = document.getElementById("sales-order-total-cogs-display");

    const soGrossMarginDisplay = document.getElementById("sales-order-gross-margin-display");
    const soGmPreFreightDisplay = document.getElementById("sales-order-gm-pre-freight-display");
    const soGmWithFreightDisplay = document.getElementById("sales-order-gm-with-freight-display");
    const soStartingMarginDisplay = document.getElementById("sales-order-starting-margin-display");
    const soMarginDifferenceDisplay = document.getElementById("sales-order-margin-difference-display");

    const salesOrderNotesBtn = document.getElementById("sales-order-notes-btn");
    const salesOrderAttachmentBtn = document.getElementById("sales-order-attachment-btn");
    const salesOrderHistoryBtn = document.getElementById("sales-order-history-btn");
    const salesOrderManualActivityBtn = document.getElementById("sales-order-manual-activity-btn");

    const salesOrderPurchaseOrdersBody = document.getElementById("sales-order-purchase-orders-body");
    const salesOrderPurchaseOrdersEmpty = document.getElementById("sales-order-purchase-orders-empty");
    const addPurchaseOrderBtn = document.getElementById("add-purchase-order-btn");

    const purchaseOrderModal = document.getElementById("purchase-order-modal");
    const closePurchaseOrderModalBtn = document.getElementById("close-purchase-order-modal");
    const savePurchaseOrderBtn = document.getElementById("save-purchase-order-btn");
    const deletePurchaseOrderBtn = document.getElementById("delete-purchase-order-btn");
    const purchaseOrderModalTitle = document.getElementById("purchase-order-modal-title");

    const poVendorPoInput = document.getElementById("purchase-order-vendor-po-input");
    const poVendorNameInput = document.getElementById("purchase-order-vendor-name-input");
    const poItemDescriptionsInput = document.getElementById("purchase-order-item-descriptions-input");
    const poPoTypeInput = document.getElementById("purchase-order-po-type-input");
    const poStorageInput = document.getElementById("purchase-order-storage-input");
    const poShipDateInput = document.getElementById("purchase-order-ship-date-input");
    const poInHandsDateInput = document.getElementById("purchase-order-in-hands-date-input");
    const poStatusInput = document.getElementById("purchase-order-po-status-input");
    const poShipmentStatusInput = document.getElementById("purchase-order-shipment-status-input");
    const poShipmentNotificationInput = document.getElementById("purchase-order-shipment-notification-input");
    const poShippingMethodInput = document.getElementById("purchase-order-shipping-method-input");
    const poShipToAddressInput = document.getElementById("purchase-order-ship-to-address-input");
    const poTrackingNumbersInput = document.getElementById("purchase-order-tracking-numbers-input");
    const poVendorPoCostInput = document.getElementById("purchase-order-vendor-po-cost-input");
    const poFreightEstimateInput = document.getElementById("purchase-order-freight-estimate-input");
    const poFreightMarkedUpInput = document.getElementById("purchase-order-freight-marked-up-input");
    const poRoyaltyInput = document.getElementById("purchase-order-royalty-input");
    const poRebateInput = document.getElementById("purchase-order-rebate-input");
    const poArtChargeInput = document.getElementById("purchase-order-art-charge-input");
    const poVasChargeInput = document.getElementById("purchase-order-vas-charge-input");
    const poOtherChargeInput = document.getElementById("purchase-order-other-charge-input");

    const poNotesBtn = document.getElementById("purchase-order-notes-btn");
    const poAttachmentBtn = document.getElementById("purchase-order-attachment-btn");
    const poHistoryBtn = document.getElementById("purchase-order-history-btn");
    const poTrackingBtn = document.getElementById("purchase-order-tracking-btn");
    const poAddressBtn = document.getElementById("purchase-order-address-btn");
    const poManualActivityBtn = document.getElementById("purchase-order-manual-activity-btn");

    const notesListModal = document.getElementById("notes-list-modal");
    const closeNotesListModalBtn = document.getElementById("close-notes-list-modal");
    const notesListModalTitle = document.getElementById("notes-list-modal-title");
    const notesListTextarea = document.getElementById("notes-list-textarea");
    const saveNoteItemBtn = document.getElementById("save-note-item-btn");
    const notesListItems = document.getElementById("notes-list-items");

    const attachmentsModal = document.getElementById("attachments-modal");
    const closeAttachmentsModalBtn = document.getElementById("close-attachments-modal");
    const attachmentsModalTitle = document.getElementById("attachments-modal-title");
    const attachmentInput = document.getElementById("attachment-input") || document.getElementById("attachments-file-input");
    const uploadAttachmentBtn = document.getElementById("upload-attachment-btn");
    const attachmentsList = document.getElementById("attachments-list") || document.getElementById("attachments-list-items");

    const historyListModal = document.getElementById("history-list-modal");
    const closeHistoryListModalBtn = document.getElementById("close-history-list-modal");
    const historyListModalTitle = document.getElementById("history-list-modal-title");
    const historyListItems = document.getElementById("history-list-items");

    const manualActivityEntryModal = document.getElementById("manual-activity-entry-modal");
    const closeManualActivityEntryModalBtn = document.getElementById("close-manual-activity-entry-modal");
    const saveManualActivityEntryBtn = document.getElementById("save-manual-activity-entry-btn");
    const manualActivityEntryTitle = document.getElementById("manual-activity-entry-title");
    const manualActivityEntryTextarea = document.getElementById("manual-activity-entry-textarea");

    const poColumnsModal = document.getElementById("po-columns-modal");
    const closePoColumnsModalBtn = document.getElementById("close-po-columns-modal");
    const savePoColumnsBtn = document.getElementById("save-po-columns-btn");
    const poColumnsOptions = document.getElementById("po-columns-options");
    const openPoColumnsModalBtn = document.getElementById("open-po-columns-modal-btn");
    const topPrintMenuBtn = document.getElementById("top-print-menu-btn");
    const topPrintDropdown = document.getElementById("top-print-dropdown");
    const topPrintSalesOrderBtn = document.getElementById("top-print-sales-order-btn");
    const topPrintProjectBtn = document.getElementById("top-print-project-btn");
    const salesOrderPrintModal = document.getElementById("sales-order-print-modal");
    const closeSalesOrderPrintModalBtn = document.getElementById("close-sales-order-print-modal");
    const salesOrderPrintSearchInput = document.getElementById("sales-order-print-search-input");
    const salesOrderPrintList = document.getElementById("sales-order-print-list");
    const salesOrderPrintPreview = document.getElementById("sales-order-print-preview");
    const salesOrderPrintPreviewCaption = document.getElementById("sales-order-print-preview-caption");
    const printSelectedSalesOrderBtn = document.getElementById("print-selected-sales-order-btn");
    const projectPrintModal = document.getElementById("project-print-modal");
    const closeProjectPrintModalBtn = document.getElementById("close-project-print-modal");
    const projectPrintSearchInput = document.getElementById("project-print-search-input");
    const projectPrintList = document.getElementById("project-print-list");
    const projectPrintPreview = document.getElementById("project-print-preview");
    const projectPrintPreviewCaption = document.getElementById("project-print-preview-caption");
    const printSelectedProjectBtn = document.getElementById("print-selected-project-btn");

let currentEditingProjectId = null;
let currentProject = null;
let currentEditingSalesOrderId = null;
let currentEditingPurchaseOrderId = null;
let draftSalesOrderPurchaseOrders = [];

    let currentListTarget = null;
    let currentAttachmentTarget = null;
    let currentHistoryTarget = null;
    let currentManualActivityTarget = null;
    let selectedSalesOrderPrintKey = "";
    let selectedProjectPrintKey = "";

    const expandedProjectIds = new Set();
    const expandedSalesOrderIds = new Set();

    const WORK_TIMER_STORAGE_KEY = "pm_active_work_timer";
    let workModeEnabled = false;
    let activeWorkTimer = loadActiveWorkTimer();

    function loadActiveWorkTimer() {
        try {
            const raw = localStorage.getItem(WORK_TIMER_STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (error) {
            return null;
        }
    }

    function saveActiveWorkTimer() {
        try {
            if (activeWorkTimer) localStorage.setItem(WORK_TIMER_STORAGE_KEY, JSON.stringify(activeWorkTimer));
            else localStorage.removeItem(WORK_TIMER_STORAGE_KEY);
        } catch (error) {}
    }

    function getWorkElapsedMs(projectId) {
        if (!activeWorkTimer || activeWorkTimer.projectId !== projectId || !activeWorkTimer.startedAt) return 0;
        return Math.max(0, Date.now() - Number(activeWorkTimer.startedAt));
    }

    function formatDuration(ms) {
        const totalSeconds = Math.floor((ms || 0) / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        return [hours, minutes, seconds].map(v => String(v).padStart(2, "0")).join(":");
    }

    function getProjectByIdFromStore(projectId) {
        return ProjectsDB.getProjectById(projectId);
    }

    function resolveProjectIdForEntity(target) {
        if (!target) return null;
        if (target.projectId) return target.projectId;

        const projects = ProjectsDB.getProjects();
        for (const project of projects) {
            const salesOrders = Array.isArray(project.salesOrders) ? project.salesOrders : [];
            if (target.soId && salesOrders.some(so => so.soId === target.soId)) return project.projectId;

            for (const so of salesOrders) {
                const purchaseOrders = Array.isArray(so.purchaseOrders) ? so.purchaseOrders : [];
                if (target.poId && purchaseOrders.some(po => po.poId === target.poId)) return project.projectId;
                if (!target.poId && target.vendorPO && purchaseOrders.some(po => po.vendorPO === target.vendorPO)) return project.projectId;
            }
        }

        if (currentProject?.projectId) return currentProject.projectId;
        return null;
    }

    function buildTimedHistoryText(projectId, text) {
        if (!projectId || !activeWorkTimer || activeWorkTimer.projectId !== projectId) {
            return text;
        }
        const elapsed = formatDuration(getWorkElapsedMs(projectId));
        return `[Work ${elapsed}] ${text}`;
    }

    function addTimedHistoryItem(target, fieldName, text, type = "auto") {
        const projectId = resolveProjectIdForEntity(target);
        addHistoryItem(target, fieldName, buildTimedHistoryText(projectId, text), type);
    }

    function ensureProjectWorkMeta(project) {
        if (!project) return;
        if (!Array.isArray(project.workTimerHistory)) {
            project.workTimerHistory = [];
        }
    }

    function startWorkTimer(projectId) {
        if (!projectId) return;

        if (activeWorkTimer?.projectId && activeWorkTimer.projectId !== projectId) {
            stopWorkTimer(false);
        }

        activeWorkTimer = {
            projectId,
            startedAt: Date.now()
        };
        saveActiveWorkTimer();

        const project = getProjectByIdFromStore(projectId);
        if (project) {
            ensureProjectWorkMeta(project);
            project.workTimerHistory.unshift({
                startedAt: activeWorkTimer.startedAt,
                stoppedAt: null
            });
            addHistoryItem(project, "orderHistory", "Work timer started", "auto");
            ProjectsDB.updateProject(projectId, project);
        }

        renderProjects();
    }

    function stopWorkTimer(addStopHistory = true) {
        if (!activeWorkTimer?.projectId) return;

        const projectId = activeWorkTimer.projectId;
        const startedAt = activeWorkTimer.startedAt;
        const stoppedAt = Date.now();

        const project = getProjectByIdFromStore(projectId);
        if (project) {
            ensureProjectWorkMeta(project);

            const openEntry = project.workTimerHistory.find(item => item.startedAt === startedAt && !item.stoppedAt);
            if (openEntry) {
                openEntry.stoppedAt = stoppedAt;
            } else {
                project.workTimerHistory.unshift({ startedAt, stoppedAt });
            }

            if (addStopHistory) {
                addHistoryItem(project, "orderHistory", `Work timer stopped (${formatDuration(stoppedAt - startedAt)})`, "auto");
            }

            ProjectsDB.updateProject(projectId, project);
        }

        activeWorkTimer = null;
        saveActiveWorkTimer();
        renderProjects();
    }

    function toggleWorkTimer(projectId) {
        if (activeWorkTimer?.projectId === projectId) {
            stopWorkTimer(true);
        } else {
            startWorkTimer(projectId);
        }
    }

    function getWorkToggleInput() {
        return document.getElementById("project-filter-work-toggle") || document.getElementById("project-filter-work");
    }

    function getUnifiedSearchValue() {
        return (projectsSearchInput?.value || globalSearchInput?.value || "").trim().toLowerCase();
    }

    function collectSearchableValues(value, bucket = []) {
        if (value == null) return bucket;

        if (Array.isArray(value)) {
            value.forEach(item => collectSearchableValues(item, bucket));
            return bucket;
        }

        if (typeof value === "object") {
            Object.values(value).forEach(item => collectSearchableValues(item, bucket));
            return bucket;
        }

        bucket.push(String(value));
        return bucket;
    }

    function getProjectSearchIndex(project) {
        if (!project || typeof project !== "object") return "";
        if (typeof project.__searchIndex === "string") return project.__searchIndex;
        const index = collectSearchableValues(project).join(" ").toLowerCase();
        try {
            Object.defineProperty(project, "__searchIndex", {
                value: index,
                configurable: true,
                enumerable: false,
                writable: true
            });
        } catch {
            project.__searchIndex = index;
        }
        return index;
    }

    function openProjectsView() {
        document.querySelectorAll(".tab-content").forEach(section => section.classList.remove("active"));
        document.getElementById("projects-view")?.classList.add("active");

        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.toggle("active", item.dataset.target === "projects-view");
        });
    }
    let projectsRenderTimer = null;

    function scheduleRenderProjects(delay = 140) {
        window.clearTimeout(projectsRenderTimer);
        projectsRenderTimer = window.setTimeout(() => {
            renderProjects();
        }, delay);
    }

    function syncGlobalProjectSearch(sourceInput) {
        const value = sourceInput?.value || "";

        if (projectsSearchInput && sourceInput !== projectsSearchInput && projectsSearchInput.value !== value) {
            projectsSearchInput.value = value;
        }

        if (globalSearchInput && sourceInput !== globalSearchInput && globalSearchInput.value !== value) {
            globalSearchInput.value = value;
        }

        openProjectsView();
        scheduleRenderProjects();
    }


    function syncWorkModeFromUi() {
        workModeEnabled = !!getWorkToggleInput()?.checked;
    }

    function injectWorkToggleRow() {
        if (document.getElementById("project-filter-work-toggle") || document.getElementById("project-filter-work")) {
            return;
        }

        const projectsView = document.getElementById("projects-view");
        const filterActions = projectsView?.querySelector(".filter-actions");
        const searchWrap = filterActions?.querySelector(".inner-search");
        const invoicedToggleItem = document.getElementById("project-filter-invoiced")?.closest(".toggle-item");
        const prebillToggleItem = document.getElementById("project-filter-prebill")?.closest(".toggle-item");

        if (!filterActions || !searchWrap || !invoicedToggleItem || !prebillToggleItem) {
            return;
        }

        let secondaryRow = filterActions.querySelector(".projects-filter-secondary-row");
        if (!secondaryRow) {
            secondaryRow = document.createElement("div");
            secondaryRow.className = "projects-filter-secondary-row";
            secondaryRow.style.display = "flex";
            secondaryRow.style.alignItems = "center";
            secondaryRow.style.gap = "16px";
            secondaryRow.style.marginTop = "10px";
            searchWrap.insertAdjacentElement("afterend", secondaryRow);
        }

        secondaryRow.appendChild(invoicedToggleItem);
        secondaryRow.appendChild(prebillToggleItem);

        const workToggleItem = document.createElement("div");
        workToggleItem.className = "toggle-item work-toggle-item";
        workToggleItem.innerHTML = `
            Work:
            <label class="switch" for="project-filter-work">
                <input id="project-filter-work" type="checkbox">
                <span class="slider"></span>
            </label>
        `;
        secondaryRow.appendChild(workToggleItem);
    }

    function getProjectTimerHtml(project) {
        if (!workModeEnabled) return "";
        const isActive = activeWorkTimer?.projectId === project.projectId;
        const label = isActive ? formatDuration(getWorkElapsedMs(project.projectId)) : "00:00:00";
        return `
            <span class="project-work-timer-wrap" style="display:inline-flex;align-items:center;gap:8px;margin-right:8px;">
                <button
                    type="button"
                    class="entity-icon-btn project-work-timer-btn ${isActive ? "active" : ""}"
                    data-work-project-id="${escapeHtml(project.projectId)}"
                    title="${isActive ? "Stop work timer" : "Start work timer"}"
                    aria-label="${isActive ? "Stop work timer" : "Start work timer"}"
                >
                    <i class="fas ${isActive ? "fa-stop" : "fa-play"}"></i>
                </button>
                <span class="project-work-timer-text">${escapeHtml(label)}</span>
            </span>
        `;
    }

    function describeValueForHistory(value) {
        if (value === null || value === undefined || value === "") return "blank";
        return String(value).trim();
    }

    function addFieldChangeHistory(target, fieldName, label, beforeValue, afterValue) {
        const beforeText = describeValueForHistory(beforeValue);
        const afterText = describeValueForHistory(afterValue);
        if (beforeText === afterText) return;
        addTimedHistoryItem(target, fieldName, `${label} changed from "${beforeText}" to "${afterText}"`, "auto");
    }

    function startWorkTimerTicker() {
        setInterval(() => {
            if (!workModeEnabled || !activeWorkTimer?.projectId) return;
            document.querySelectorAll(".project-work-timer-text").forEach(el => {
                const wrap = el.closest(".project-work-timer-wrap");
                const btn = wrap?.querySelector("[data-work-project-id]");
                if (!btn) return;
                const projectId = btn.dataset.workProjectId;
                if (projectId === activeWorkTimer.projectId) {
                    el.textContent = formatDuration(getWorkElapsedMs(projectId));
                }
            });
        }, 1000);
    }

    function clone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text ?? "";
        return div.innerHTML;
    }

    function formatDate(dateString) {
        if (!dateString) return "-";
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return "-";
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    }

    function formatDateTime(dateString) {
        if (!dateString) return "-";
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return "-";
        return date.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    }

    function parseNumber(value) {
        const parsed = Number(value);
        return Number.isFinite(parsed) ? parsed : 0;
    }

    function formatMoney(value) {
        return `$${parseNumber(value).toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    }

    function formatPercent(value) {
        return `${parseNumber(value).toFixed(2)}%`;
    }


    function getFlattenedSalesOrdersForPrint() {
        const rows = [];
        (ProjectsDB.getProjects() || []).forEach(project => {
            (project.salesOrders || []).forEach(so => {
                rows.push({
                    key: `${project.projectId}__${so.soId || so.soNumber || Math.random().toString(36).slice(2, 8)}`,
                    project,
                    so,
                    totals: ProjectsDB.calcSalesOrderTotals(so)
                });
            });
        });
        return rows;
    }

    function getSalesOrderPrintSearchText(entry) {
        return [
            entry.so.soNumber,
            entry.so.clientName,
            entry.so.clientAccount,
            entry.so.clientPO,
            entry.project.opportunityName,
            entry.project.projectId,
            entry.so.salesPerson,
            entry.so.psaName,
            ...(entry.so.purchaseOrders || []).map(po => `${po.vendorPO || ""} ${po.vendorName || ""} ${po.itemDescriptions || ""}`)
        ].join(" ").toLowerCase();
    }

    function renderSalesOrderPrintList() {
        if (!salesOrderPrintList) return;

        const query = (salesOrderPrintSearchInput?.value || "").trim().toLowerCase();
        const rows = getFlattenedSalesOrdersForPrint()
            .filter(entry => !query || getSalesOrderPrintSearchText(entry).includes(query))
            .sort((a, b) => String(a.so.soNumber || a.so.soId || "").localeCompare(String(b.so.soNumber || b.so.soId || "")));

        if (!rows.length) {
            salesOrderPrintList.innerHTML = '<div class="empty-text">No sales orders found.</div>';
            selectedSalesOrderPrintKey = "";
            renderSalesOrderPrintPreview(null);
            return;
        }

        if (!selectedSalesOrderPrintKey || !rows.some(item => item.key === selectedSalesOrderPrintKey)) {
            selectedSalesOrderPrintKey = rows[0].key;
        }

        salesOrderPrintList.innerHTML = rows.map(entry => `
            <button type="button" class="sales-order-print-option ${entry.key === selectedSalesOrderPrintKey ? "active" : ""}" data-print-key="${escapeHtml(entry.key)}">
                <strong>${escapeHtml(entry.so.soNumber || entry.so.soId || "Untitled SO")}</strong>
                <span>${escapeHtml(entry.so.clientName || "-")} · ${escapeHtml(entry.project.opportunityName || "-")}</span>
                <span>${escapeHtml(entry.so.clientAccount || "No client account")}</span>
            </button>
        `).join("");

        salesOrderPrintList.querySelectorAll("[data-print-key]").forEach(btn => {
            btn.addEventListener("click", () => {
                selectedSalesOrderPrintKey = btn.dataset.printKey || "";
                renderSalesOrderPrintList();
            });
        });

        renderSalesOrderPrintPreview(rows.find(item => item.key === selectedSalesOrderPrintKey) || null);
    }

    function renderSalesOrderPrintPreview(entry) {
        if (!salesOrderPrintPreview || !salesOrderPrintPreviewCaption || !printSelectedSalesOrderBtn) return;

        if (!entry) {
            salesOrderPrintPreview.innerHTML = '<div class="empty-text">Select a sales order from the left.</div>';
            salesOrderPrintPreviewCaption.textContent = 'Select a sales order to print.';
            printSelectedSalesOrderBtn.disabled = true;
            return;
        }

        salesOrderPrintPreview.innerHTML = buildSalesOrderPrintPreviewHtml(entry);
        salesOrderPrintPreviewCaption.textContent = `${entry.so.soNumber || entry.so.soId || "Sales Order"} · ${entry.so.clientName || entry.project.opportunityName || ""}`;
        printSelectedSalesOrderBtn.disabled = false;
    }

    function getPurchaseOrderTrackingText(po) {
        if (Array.isArray(po.trackingNumbersList) && po.trackingNumbersList.length) {
            return po.trackingNumbersList.map(item => item.text).join(", ");
        }
        if (Array.isArray(po.trackingNumbers) && po.trackingNumbers.length) {
            return po.trackingNumbers.join(", ");
        }
        return "-";
    }

    function getPurchaseOrderShippingAddressText(po) {
        if (Array.isArray(po.shippingAddressList) && po.shippingAddressList.length) {
            return po.shippingAddressList.map(item => item.text).join(", ");
        }
        if (po.shipToAddress) return po.shipToAddress;
        return "-";
    }

    function getFlattenedProjectsForPrint() {
        return ProjectsDB.getProjects().map(project => {
            const salesOrders = Array.isArray(project.salesOrders) ? project.salesOrders : [];
            const firstSalesOrder = salesOrders[0] || {};
            return {
                key: project.projectId || project.opportunityName || `project-${Math.random().toString(36).slice(2, 8)}`,
                project,
                salesOrders,
                clientName: firstSalesOrder.clientName || "",
                clientAccount: firstSalesOrder.clientAccount || ""
            };
        });
    }

    function getProjectPrintSearchText(entry) {
        return [
            entry.project.projectId,
            entry.project.opportunityName,
            entry.clientName,
            entry.clientAccount,
            ...(entry.salesOrders || []).map(so => so.soNumber || so.soId || "")
        ].join(" ").toLowerCase();
    }

    function buildSalesOrderSummaryRowsHtml(salesOrders) {
        if (!salesOrders.length) {
            return `<tr><td colspan="7" class="empty-text">No sales orders linked to this project.</td></tr>`;
        }

        const rowsHtml = salesOrders.map(so => {
            const totals = ProjectsDB.calcSalesOrderTotals(so);
            return `
                <tr>
                    <td>${escapeHtml(so.soNumber || so.soId || "-")}</td>
                    <td>${escapeHtml(so.clientName || "-")}</td>
                    <td>${escapeHtml(so.clientPO || "-")}</td>
                    <td class="money">${escapeHtml(formatMoney(so.ebsSubTotal))}</td>
                    <td class="money">${escapeHtml(formatMoney(totals.totalVendorPOCost))}</td>
                    <td class="money">${escapeHtml(formatMoney(so.freightCharge))}</td>
                    <td class="money">${escapeHtml(formatPercent(totals.gmWithFreight * 100))}</td>
                </tr>
            `;
        }).join("");

        const totalsRow = salesOrders.reduce((acc, so) => {
            const totals = ProjectsDB.calcSalesOrderTotals(so);
            acc.ebsSubTotal += Number(so.ebsSubTotal) || 0;
            acc.poCost += Number(totals.totalVendorPOCost) || 0;
            acc.freightCharge += Number(so.freightCharge) || 0;
            acc.marginWithFreight += Number(totals.gmWithFreight) || 0;
            acc.count += 1;
            return acc;
        }, { ebsSubTotal: 0, poCost: 0, freightCharge: 0, marginWithFreight: 0, count: 0 });

        const averageMarginWithFreight = totalsRow.count ? (totalsRow.marginWithFreight / totalsRow.count) : 0;

        return `${rowsHtml}
            <tr class="print-preview-total-row">
                <td colspan="3"><strong>Totals</strong></td>
                <td class="money"><strong>${escapeHtml(formatMoney(totalsRow.ebsSubTotal))}</strong></td>
                <td class="money"><strong>${escapeHtml(formatMoney(totalsRow.poCost))}</strong></td>
                <td class="money"><strong>${escapeHtml(formatMoney(totalsRow.freightCharge))}</strong></td>
                <td class="money"><strong>${escapeHtml(formatPercent(averageMarginWithFreight * 100))}</strong></td>
            </tr>
        `;
    }

    function buildProjectSalesOrderDetailBlocksHtml(project) {
        const salesOrders = Array.isArray(project.salesOrders) ? project.salesOrders : [];
        if (!salesOrders.length) {
            return '<div class="empty-text">No sales orders linked to this project.</div>';
        }

        return salesOrders.map(so => {
            const purchaseOrders = Array.isArray(so.purchaseOrders) ? so.purchaseOrders : [];
            const totals = ProjectsDB.calcSalesOrderTotals(so);
            return `
                <div class="print-preview-so-block">
                    <div class="print-preview-so-header">
                        <strong>${escapeHtml(so.soNumber || so.soId || "Sales Order")}</strong>
                        <span class="print-preview-so-meta">Client PO: ${escapeHtml(so.clientPO || "-")} · In Hands: ${escapeHtml(formatDate(so.inHandsDate))}</span>
                    </div>
                    <div class="print-preview-sheet" style="padding: 14px;">
                        <div class="print-preview-subgrid">
                            <div class="print-preview-item"><label>Client Name</label><div>${escapeHtml(so.clientName || "-")}</div></div>
                            <div class="print-preview-item"><label>Client Account</label><div>${escapeHtml(so.clientAccount || "-")}</div></div>
                            <div class="print-preview-item"><label>Status</label><div>${escapeHtml(so.orderStatus || "-")}</div></div>
                        </div>
                        <div class="print-preview-section">
                            <div class="print-preview-section-head">Purchase Order Details</div>
                            <table class="print-preview-table compact">
                                <thead>
                                    <tr>
                                        <th>PO#</th>
                                        <th>Vendor</th>
                                        <th>Item Descriptions</th>
                                        <th>Ship Date</th>
                                        <th>In Hands</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>${buildPurchaseOrderRowsHtml(purchaseOrders)}</tbody>
                            </table>
                        </div>
                        <div class="print-preview-section">
                            <div class="print-preview-section-head">Freight Estimate</div>
                            <table class="print-preview-table compact">
                                <thead>
                                    <tr>
                                        <th>PO#</th>
                                        <th>PO Type</th>
                                        <th>Tracking</th>
                                        <th class="money">Freight Estimate</th>
                                        <th class="money">Freight Markup</th>
                                    </tr>
                                </thead>
                                <tbody>${buildFreightEstimateRowsHtml(purchaseOrders)}</tbody>
                            </table>
                        </div>
                        <div class="print-preview-section">
                            <div class="print-preview-section-head">Total Vendor PO Cost</div>
                            <table class="print-preview-table compact">
                                <thead>
                                    <tr>
                                        <th>PO#</th>
                                        <th>Shipping Method</th>
                                        <th>Shipping Address</th>
                                        <th class="money">Total Vendor PO $</th>
                                    </tr>
                                </thead>
                                <tbody>${buildVendorCostRowsHtml(purchaseOrders)}</tbody>
                            </table>
                        </div>
                        <div class="print-preview-summary">
                            <div class="print-summary-card">
                                <div class="print-preview-section-head">Revenue</div>
                                <div class="print-summary-lines">
                                    <div class="print-summary-line"><span>Total Revenue</span><strong>${escapeHtml(formatMoney(totals.totalRevenue))}</strong></div>
                                </div>
                            </div>
                            <div class="print-summary-card">
                                <div class="print-preview-section-head">COGS</div>
                                <div class="print-summary-lines">
                                    <div class="print-summary-line"><span>Total COGS</span><strong>${escapeHtml(formatMoney(totals.totalCOGS))}</strong></div>
                                </div>
                            </div>
                            <div class="print-summary-card">
                                <div class="print-preview-section-head">Gross Margin</div>
                                <div class="print-summary-lines">
                                    <div class="print-summary-line"><span>Gross Margin</span><strong>${escapeHtml(formatMoney(totals.grossMargin))}</strong></div>
                                    <div class="print-summary-line highlight"><span>GM % w/ Freight</span><strong>${escapeHtml(formatPercent(totals.gmWithFreight * 100))}</strong></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join("");
    }

    function renderProjectPrintList() {
        if (!projectPrintList) return;
        const query = (projectPrintSearchInput?.value || "").trim().toLowerCase();
        const rows = getFlattenedProjectsForPrint().filter(entry => !query || getProjectPrintSearchText(entry).includes(query));

        if (!rows.length) {
            projectPrintList.innerHTML = '<div class="empty-text">No projects found.</div>';
            selectedProjectPrintKey = "";
            renderProjectPrintPreview(null);
            return;
        }

        if (!selectedProjectPrintKey || !rows.some(item => item.key === selectedProjectPrintKey)) {
            selectedProjectPrintKey = rows[0].key;
        }

        projectPrintList.innerHTML = rows.map(entry => `
            <button type="button" class="sales-order-print-option ${entry.key === selectedProjectPrintKey ? "active" : ""}" data-project-print-key="${escapeHtml(entry.key)}">
                <strong>${escapeHtml(entry.project.projectId || entry.project.opportunityName || "Project")}</strong>
                <span>${escapeHtml(entry.project.opportunityName || "-")}</span>
                <span>${escapeHtml(entry.clientName || entry.clientAccount || `${entry.salesOrders.length} sales order(s)`)}</span>
            </button>
        `).join("");

        projectPrintList.querySelectorAll("[data-project-print-key]").forEach(btn => {
            btn.addEventListener("click", () => {
                selectedProjectPrintKey = btn.dataset.projectPrintKey || "";
                renderProjectPrintList();
            });
        });

        renderProjectPrintPreview(rows.find(item => item.key === selectedProjectPrintKey) || null);
    }

    function buildProjectPrintPreviewHtml(entry) {
        const { project, salesOrders, clientAccount } = entry;
        const aggregateTotals = salesOrders.reduce((acc, so) => {
            const totals = ProjectsDB.calcSalesOrderTotals(so);
            acc.totalRevenue += totals.totalRevenue;
            acc.totalCOGS += totals.totalCOGS;
            acc.grossMargin += totals.grossMargin;
            return acc;
        }, { totalRevenue: 0, totalCOGS: 0, grossMargin: 0 });

        return `
            <div class="print-preview-sheet">
                <div>
                    <h4 class="print-preview-title">Project Print Preview</h4>
                    <p class="print-preview-subtitle">${escapeHtml(project.projectId || "Project")} · ${escapeHtml(project.opportunityName || "-")}</p>
                </div>

                <div class="print-preview-grid">
                    <div class="print-preview-item"><label>Opportunity</label><div>${escapeHtml(project.opportunityName || "-")}</div></div>
                    <div class="print-preview-item"><label>Gross Margin</label><div>${escapeHtml(formatMoney(aggregateTotals.grossMargin))}</div></div>
                    <div class="print-preview-item"><label>Client Account</label><div>${escapeHtml(clientAccount || "-")}</div></div>
                    <div class="print-preview-item"><label>Sales Person</label><div>${escapeHtml(salesOrders[0]?.salesPerson || "-")}</div></div>
                </div>

                <div class="print-preview-section">
                    <div class="print-preview-section-head">Sales Order Summary</div>
                    <table class="print-preview-table">
                        <thead>
                            <tr>
                                <th>SO #</th>
                                <th>Client Name</th>
                                <th>Client PO</th>
                                <th class="money">EBS Sub Total</th>
                                <th class="money">PO Cost</th>
                                <th class="money">Freight Charge</th>
                                <th class="money">Margin w/ Freight</th>
                            </tr>
                        </thead>
                        <tbody>${buildSalesOrderSummaryRowsHtml(salesOrders)}</tbody>
                    </table>
                </div>

                <div class="print-preview-project-blocks">
                    ${buildProjectSalesOrderDetailBlocksHtml(project)}
                </div>
            </div>
        `;
    }

    function renderProjectPrintPreview(entry) {
        if (!projectPrintPreview || !projectPrintPreviewCaption || !printSelectedProjectBtn) return;
        if (!entry) {
            projectPrintPreview.innerHTML = '<div class="empty-text">Select a project from the left.</div>';
            projectPrintPreviewCaption.textContent = 'Select a project to print.';
            printSelectedProjectBtn.disabled = true;
            return;
        }
        projectPrintPreview.innerHTML = buildProjectPrintPreviewHtml(entry);
        projectPrintPreviewCaption.textContent = `${entry.project.projectId || 'Project'} · ${entry.salesOrders.length} sales order(s)`;
        printSelectedProjectBtn.disabled = false;
    }

    function buildPurchaseOrderRowsHtml(purchaseOrders) {
        if (!purchaseOrders.length) {
            return `<tr><td colspan="6" class="empty-text">No purchase orders linked to this sales order.</td></tr>`;
        }

        return purchaseOrders.map(po => `
            <tr>
                <td>${escapeHtml(po.vendorPO || po.poId || "-")}</td>
                <td>${escapeHtml(po.vendorName || "-")}</td>
                <td>${escapeHtml(po.itemDescriptions || "-")}</td>
                <td>${escapeHtml(formatDate(po.shipDate))}</td>
                <td>${escapeHtml(formatDate(po.inHandsDate))}</td>
                <td>${escapeHtml(po.poStatus || "-")}</td>
            </tr>
        `).join("");
    }

    function buildFreightEstimateRowsHtml(purchaseOrders) {
        if (!purchaseOrders.length) {
            return `<tr><td colspan="5" class="empty-text">No purchase orders linked to this sales order.</td></tr>`;
        }

        return purchaseOrders.map(po => `
            <tr>
                <td>${escapeHtml(po.vendorPO || po.poId || "-")}</td>
                <td>${escapeHtml(po.poType || "-")}</td>
                <td>${escapeHtml(getPurchaseOrderTrackingText(po))}</td>
                <td class="money">${escapeHtml(formatMoney(po.freightEstimate))}</td>
                <td class="money">${escapeHtml(formatMoney(po.freightMarkedUp))}</td>
            </tr>
        `).join("");
    }

    function buildVendorCostRowsHtml(purchaseOrders) {
        if (!purchaseOrders.length) {
            return `<tr><td colspan="4" class="empty-text">No purchase orders linked to this sales order.</td></tr>`;
        }

        return purchaseOrders.map(po => `
            <tr>
                <td>${escapeHtml(po.vendorPO || po.poId || "-")}</td>
                <td>${escapeHtml(po.shippingMethod || "-")}</td>
                <td>${escapeHtml(getPurchaseOrderShippingAddressText(po))}</td>
                <td class="money">${escapeHtml(formatMoney(po.vendorPOCost))}</td>
            </tr>
        `).join("");
    }

    function buildSalesOrderPrintPreviewHtml(entry) {
        const { project, so, totals } = entry;
        const purchaseOrders = Array.isArray(so.purchaseOrders) ? so.purchaseOrders : [];

        return `
            <div class="print-preview-sheet">
                <div>
                    <h4 class="print-preview-title">Sales Order Print Preview</h4>
                    <p class="print-preview-subtitle">Ready to print for ${escapeHtml(so.soNumber || so.soId || "Sales Order")}</p>
                </div>

                <div class="print-preview-grid">
                    <div class="print-preview-item"><label>Sales Order #</label><div>${escapeHtml(so.soNumber || so.soId || "-")}</div></div>
                    <div class="print-preview-item"><label>Opportunity Name</label><div>${escapeHtml(project.opportunityName || "-")}</div></div>
                    <div class="print-preview-item"><label>Client Name</label><div>${escapeHtml(so.clientName || "-")}</div></div>
                    <div class="print-preview-item"><label>Client Account</label><div>${escapeHtml(so.clientAccount || "-")}</div></div>
                    <div class="print-preview-item"><label>Client PO</label><div>${escapeHtml(so.clientPO || "-")}</div></div>
                    <div class="print-preview-item"><label>In Hands Date</label><div>${escapeHtml(formatDate(so.inHandsDate))}</div></div>
                </div>

                <div class="print-preview-section">
                    <div class="print-preview-section-head">Purchase Order Details</div>
                    <table class="print-preview-table">
                        <thead>
                            <tr>
                                <th>PO#</th>
                                <th>Vendor</th>
                                <th>Item Descriptions</th>
                                <th>Ship Date</th>
                                <th>In Hands</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>${buildPurchaseOrderRowsHtml(purchaseOrders)}</tbody>
                    </table>
                </div>

                <div class="print-preview-section">
                    <div class="print-preview-section-head">Freight Estimate (including freight POs)</div>
                    <table class="print-preview-table">
                        <thead>
                            <tr>
                                <th>PO#</th>
                                <th>PO Type</th>
                                <th>Tracking</th>
                                <th class="money">Freight Estimate</th>
                                <th class="money">Freight Markup</th>
                            </tr>
                        </thead>
                        <tbody>${buildFreightEstimateRowsHtml(purchaseOrders)}</tbody>
                    </table>
                </div>

                <div class="print-preview-section">
                    <div class="print-preview-section-head">Total Vendor PO Cost (no freight POs)</div>
                    <table class="print-preview-table">
                        <thead>
                            <tr>
                                <th>PO#</th>
                                <th>Shipping Method</th>
                                <th>Shipping Address</th>
                                <th class="money">Total Vendor PO $</th>
                            </tr>
                        </thead>
                        <tbody>${buildVendorCostRowsHtml(purchaseOrders)}</tbody>
                    </table>
                </div>

                <div class="print-preview-summary">
                    <div class="print-summary-card">
                        <div class="print-preview-section-head">Revenue</div>
                        <div class="print-summary-lines">
                            <div class="print-summary-line"><span>EBS Order Subtotal</span><strong>${escapeHtml(formatMoney(so.ebsSubTotal))}</strong></div>
                            <div class="print-summary-line"><span>Freight Charges</span><strong>${escapeHtml(formatMoney(so.freightCharge))}</strong></div>
                            <div class="print-summary-line"><span>Other</span><strong>${escapeHtml(formatMoney(so.otherRevenue))}</strong></div>
                            <div class="print-summary-line total"><span>Total Revenue</span><strong>${escapeHtml(formatMoney(totals.totalRevenue))}</strong></div>
                        </div>
                    </div>
                    <div class="print-summary-card">
                        <div class="print-preview-section-head">COGS</div>
                        <div class="print-summary-lines">
                            <div class="print-summary-line"><span>Total Vendor PO Cost</span><strong>${escapeHtml(formatMoney(totals.totalVendorPOCost))}</strong></div>
                            <div class="print-summary-line"><span>Freight Estimate</span><strong>${escapeHtml(formatMoney(totals.totalFreightEstimate))}</strong></div>
                            <div class="print-summary-line"><span>Royalties</span><strong>${escapeHtml(formatMoney(totals.totalRoyalty))}</strong></div>
                            <div class="print-summary-line"><span>Rebate</span><strong>${escapeHtml(formatMoney(totals.totalRebate))}</strong></div>
                            <div class="print-summary-line"><span>Art Charges</span><strong>${escapeHtml(formatMoney(totals.totalArtCharge))}</strong></div>
                            <div class="print-summary-line"><span>VAS Charges</span><strong>${escapeHtml(formatMoney(totals.totalVASCharge))}</strong></div>
                            <div class="print-summary-line"><span>Other Charges</span><strong>${escapeHtml(formatMoney(totals.totalOtherCharge))}</strong></div>
                            <div class="print-summary-line total"><span>Total COGS</span><strong>${escapeHtml(formatMoney(totals.totalCOGS))}</strong></div>
                        </div>
                    </div>
                    <div class="print-summary-card">
                        <div class="print-preview-section-head">Gross Margin</div>
                        <div class="print-summary-lines">
                            <div class="print-summary-line"><span>Gross Margin</span><strong>${escapeHtml(formatMoney(totals.grossMargin))}</strong></div>
                            <div class="print-summary-line"><span>Gross Margin % before Freight</span><strong>${escapeHtml(formatPercent(totals.gmPreFreight * 100))}</strong></div>
                            <div class="print-summary-line highlight"><span>Gross Margin % w/ Freight</span><strong>${escapeHtml(formatPercent(totals.gmWithFreight * 100))}</strong></div>
                            <div class="print-summary-line"><span>Starting Margin</span><strong>${escapeHtml(formatPercent(totals.startingMargin * 100))}</strong></div>
                            <div class="print-summary-line"><span>Margin +/-</span><strong>${escapeHtml(formatPercent(totals.marginDifference * 100))}</strong></div>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    function buildSalesOrderPrintDocument(entry) {
        const { project, so } = entry;
        const content = buildSalesOrderPrintPreviewHtml(entry);
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Print ${escapeHtml(so.soNumber || so.soId || "Sales Order")}</title>
<style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111827; background: #ffffff; }
    .page { padding: 18px; }
    .print-preview-sheet { display: flex; flex-direction: column; gap: 14px; }
    .print-preview-title { margin: 0; font-size: 20px; }
    .print-preview-subtitle { margin: 4px 0 0; font-size: 12px; color: #4b5563; }
    .print-preview-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; }
    .print-preview-item { border: 1px solid #cbd5e1; padding: 8px 10px; }
    .print-preview-item label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #4b5563; margin-bottom: 4px; }
    .print-preview-item div { font-size: 13px; font-weight: 700; }
    .print-preview-section, .print-summary-card { border: 2px solid #111827; }
    .print-preview-section-head { background: #8b8b8b; color: #ffffff; padding: 8px 10px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
    .print-preview-table { width: 100%; border-collapse: collapse; }
    .print-preview-table th, .print-preview-table td { border: 1px solid #111827; padding: 6px 8px; font-size: 12px; vertical-align: top; }
    .print-preview-table th { background: #8e6fb0; color: #ffffff; }
    .print-preview-table .money { text-align: right; white-space: nowrap; }
    .print-preview-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .print-summary-card .print-preview-section-head { background: #e5e7eb; color: #111827; }
    .print-summary-lines { padding: 8px 10px; }
    .print-summary-line { display: flex; justify-content: space-between; gap: 12px; padding: 3px 0; border-bottom: 1px solid #d1d5db; font-size: 12px; }
    .print-summary-line:last-child { border-bottom: 0; }
    .print-summary-line.total { font-weight: 800; }
    .print-summary-line.highlight { background: #fff200; padding: 6px 8px; margin: 6px -8px 0; }
    .empty-text { color: #6b7280; }
    @page { size: auto; margin: 10mm; }
</style>
</head>
<body>
    <div class="page">${content}</div>
    <script>
        window.addEventListener('load', () => {
            window.print();
            setTimeout(() => window.close(), 150);
        });
    <\/script>
</body>
</html>`;
    }

    function buildProjectPrintDocument(entry) {
        const content = buildProjectPrintPreviewHtml(entry);
        return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Print ${escapeHtml(entry.project.projectId || "Project")}</title>
<style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: #111827; background: #ffffff; }
    .page { padding: 18px; }
    .print-preview-sheet { display: flex; flex-direction: column; gap: 14px; }
    .print-preview-title { margin: 0; font-size: 20px; }
    .print-preview-subtitle { margin: 4px 0 0; font-size: 12px; color: #4b5563; }
    .print-preview-grid, .print-preview-subgrid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px 12px; }
    .print-preview-item { border: 1px solid #cbd5e1; padding: 8px 10px; }
    .print-preview-item label { display: block; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #4b5563; margin-bottom: 4px; }
    .print-preview-item div { font-size: 13px; font-weight: 700; }
    .print-preview-section, .print-summary-card, .print-preview-so-block { border: 2px solid #111827; }
    .print-preview-section-head { background: #8b8b8b; color: #ffffff; padding: 8px 10px; font-size: 12px; font-weight: 700; text-transform: uppercase; }
    .print-preview-table { width: 100%; border-collapse: collapse; }
    .print-preview-table th, .print-preview-table td { border: 1px solid #111827; padding: 6px 8px; font-size: 12px; vertical-align: top; }
    .print-preview-table th { background: #8e6fb0; color: #ffffff; }
    .print-preview-table .money { text-align: right; white-space: nowrap; }
    .print-preview-summary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
    .print-summary-card .print-preview-section-head { background: #e5e7eb; color: #111827; }
    .print-summary-lines { padding: 8px 10px; }
    .print-summary-line { display: flex; justify-content: space-between; gap: 12px; padding: 3px 0; border-bottom: 1px solid #d1d5db; font-size: 12px; }
    .print-summary-line:last-child { border-bottom: 0; }
    .print-summary-line.highlight { background: #fff200; padding: 6px 8px; margin: 6px -8px 0; }
    .print-preview-project-blocks { display: flex; flex-direction: column; gap: 14px; }
    .print-preview-so-header { display: flex; justify-content: space-between; gap: 12px; padding: 8px 10px; background: #dbeafe; border-bottom: 1px solid #111827; }
    .print-preview-so-meta { font-size: 12px; color: #334155; }
    .empty-text { color: #6b7280; }
    @page { size: auto; margin: 10mm; }
</style>
</head>
<body>
    <div class="page">${content}</div>
    <script>
        window.addEventListener('load', () => {
            window.print();
            setTimeout(() => window.close(), 150);
        });
    <\/script>
</body>
</html>`;
    }

    function openSalesOrderPrintModal() {
        closeTopPrintDropdown();
        if (!salesOrderPrintModal) return;
        selectedSalesOrderPrintKey = "";
        if (salesOrderPrintSearchInput) salesOrderPrintSearchInput.value = projectsSearchInput?.value || globalSearchInput?.value || "";
        renderSalesOrderPrintList();
        salesOrderPrintModal.classList.remove("hidden");
        salesOrderPrintSearchInput?.focus();
    }

    function openProjectPrintModal() {
        closeTopPrintDropdown();
        if (!projectPrintModal) return;
        selectedProjectPrintKey = "";
        if (projectPrintSearchInput) projectPrintSearchInput.value = projectsSearchInput?.value || globalSearchInput?.value || "";
        renderProjectPrintList();
        projectPrintModal.classList.remove("hidden");
        projectPrintSearchInput?.focus();
    }

    function closeSalesOrderPrintModal() {
        salesOrderPrintModal?.classList.add("hidden");
    }

    function closeProjectPrintModal() {
        projectPrintModal?.classList.add("hidden");
    }

    function printSelectedProject() {
        const entry = getFlattenedProjectsForPrint().find(item => item.key === selectedProjectPrintKey);
        if (!entry) return;
        const printWindow = window.open("", "_blank", "width=1280,height=900");
        if (!printWindow) return;
        printWindow.document.open();
        printWindow.document.write(buildProjectPrintDocument(entry));
        printWindow.document.close();
    }

    function toggleTopPrintDropdown() {
        if (!topPrintDropdown || !topPrintMenuBtn) return;
        const willOpen = topPrintDropdown.classList.contains('hidden');
        topPrintDropdown.classList.toggle('hidden', !willOpen);
        topPrintMenuBtn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    }

    function closeTopPrintDropdown() {
        if (!topPrintDropdown || !topPrintMenuBtn) return;
        topPrintDropdown.classList.add('hidden');
        topPrintMenuBtn.setAttribute('aria-expanded', 'false');
    }

    function printSelectedSalesOrder() {        const entry = getFlattenedSalesOrdersForPrint().find(item => item.key === selectedSalesOrderPrintKey);
        if (!entry) return;
        const printWindow = window.open("", "_blank", "width=1200,height=900");
        if (!printWindow) return;
        printWindow.document.open();
        printWindow.document.write(buildSalesOrderPrintDocument(entry));
        printWindow.document.close();
    }

    function getPriorityClass(priority) {
        const map = {
            urgent: "priority-urgent",
            high: "priority-high",
            medium: "priority-medium",
            normal: "priority-normal",
            low: "priority-low"
        };
        return map[String(priority || "").toLowerCase()] || "priority-normal";
    }

    function getCurrentSalesOrder() {
        if (!currentEditingSalesOrderId || !currentProject) return null;
        return (currentProject.salesOrders || []).find(so => so.soId === currentEditingSalesOrderId) || null;
    }

function getActiveSalesOrderPurchaseOrders() {
    const so = getCurrentSalesOrder();
    if (so) {
        ProjectsDB.ensureArrayField(so, "purchaseOrders");
        return so.purchaseOrders;
    }

    if (!Array.isArray(draftSalesOrderPurchaseOrders)) {
        draftSalesOrderPurchaseOrders = [];
    }

    return draftSalesOrderPurchaseOrders;
}

function getCurrentPurchaseOrder() {
    if (!currentEditingPurchaseOrderId) return null;

    const purchaseOrders = getActiveSalesOrderPurchaseOrders();
    return purchaseOrders.find(po => po.poId === currentEditingPurchaseOrderId) || null;
}

function resolveSalesOrderFromProject(project, soId) {
    if (!project || !soId) return null;
    const direct = (Array.isArray(project.salesOrders) ? project.salesOrders : []).find(item => item.soId === soId);
    if (direct) return direct;

    const allProjects = [project, ...ProjectsDB.getProjects().filter(item => item && item.projectId !== project.projectId)];
    for (const candidateProject of allProjects) {
        const match = (Array.isArray(candidateProject?.salesOrders) ? candidateProject.salesOrders : []).find(item => item.soId === soId);
        if (match) return match;
    }

    return null;
}

function resolvePurchaseOrderFromProject(project, soId, poId) {
    if (!project || !poId) return null;

    const salesOrdersToCheck = [];
    const directSalesOrder = resolveSalesOrderFromProject(project, soId);
    if (directSalesOrder) salesOrdersToCheck.push(directSalesOrder);

    (Array.isArray(project.salesOrders) ? project.salesOrders : []).forEach(item => {
        if (!salesOrdersToCheck.includes(item)) salesOrdersToCheck.push(item);
    });

    for (const so of salesOrdersToCheck) {
        const po = (Array.isArray(so?.purchaseOrders) ? so.purchaseOrders : []).find(item => item.poId === poId);
        if (po) return { salesOrder: so, purchaseOrder: po };
    }

    const hierarchySalesOrders = soId ? [resolveSalesOrderFromProject(project, soId)] : [];
    hierarchySalesOrders.filter(Boolean).forEach(so => {
        const po = getHierarchyPurchaseOrders(project.projectId, so).find(item => item.poId === poId);
        if (po) {
            if (!Array.isArray(so.purchaseOrders)) so.purchaseOrders = [];
            if (!so.purchaseOrders.some(item => item.poId === po.poId)) {
                so.purchaseOrders.push(po);
            }
        }
    });

    for (const so of salesOrdersToCheck) {
        const po = (Array.isArray(so?.purchaseOrders) ? so.purchaseOrders : []).find(item => item.poId === poId);
        if (po) return { salesOrder: so, purchaseOrder: po };
    }

    return null;
}

    function ensureEntityArrays(entity, config) {
        if (!entity) return;
        (config.notes || []).forEach(field => ProjectsDB.ensureArrayField(entity, field));
        (config.attachments || []).forEach(field => ProjectsDB.ensureArrayField(entity, field));
        (config.history || []).forEach(field => ProjectsDB.ensureArrayField(entity, field));
    }

    function ensureProjectShape(project) {
        ProjectsDB.ensureArrayField(project, "orderRemarks");
        ProjectsDB.ensureArrayField(project, "projectAttachment");
        ProjectsDB.ensureArrayField(project, "orderHistory");
        ProjectsDB.ensureArrayField(project, "salesOrders");

        project.salesOrders.forEach(so => {
            ProjectsDB.ensureArrayField(so, "salesOrderRemarks");
            ProjectsDB.ensureArrayField(so, "salesOrderAttachment");
            ProjectsDB.ensureArrayField(so, "salesOrderHistory");
            ProjectsDB.ensureArrayField(so, "purchaseOrders");

            so.purchaseOrders.forEach(po => {
    ProjectsDB.ensureArrayField(po, "poNotes");
    ProjectsDB.ensureArrayField(po, "purchaseOrderAttachment");
    ProjectsDB.ensureArrayField(po, "purchaseOrderHistory");
    ProjectsDB.ensureArrayField(po, "trackingNumbers");
    ProjectsDB.ensureArrayField(po, "trackingNumbersList");
    ProjectsDB.ensureArrayField(po, "shippingAddressList");

    if (!po.trackingNumbersList.length && Array.isArray(po.trackingNumbers)) {
        po.trackingNumbersList = po.trackingNumbers.map(item =>
            ProjectsDB.createListItem(item, "manual")
        );
    }

    if (!po.shippingAddressList.length && po.shipToAddress) {
        po.shippingAddressList = [ProjectsDB.createListItem(po.shipToAddress, "manual")];
    }
});
        });
    }

function addHistoryItem(target, fieldName, text, type = "auto") {
    ProjectsDB.ensureArrayField(target, fieldName);
    target[fieldName].unshift(ProjectsDB.createListItem(text, type));
}

function addEntityFieldDiffs(target, historyField, diffConfig = []) {
    diffConfig.forEach(item => {
        addFieldChangeHistory(target, historyField, item.label, item.before, item.after);
    });
}

function persistCurrentProjectState() {
    if (currentEditingProjectId && currentProject) {
        ProjectsDB.updateProject(currentEditingProjectId, currentProject);
    }
}

    function getProjectPayload() {
        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        return {
            projectId: projectIdInput.value.trim(),
            opportunityName: projectOpportunityNameInput.value.trim(),
            priority: projectPriorityInput.value,
            orderType: projectOrderTypeInput.value,
            orderDate: projectOrderDateInput.value,
            orderStatus: projectOrderStatusInput.value,
            orderRemarks: currentProject?.orderRemarks || [],
            orderHistory: currentProject?.orderHistory || [],
            projectAttachment: currentProject?.projectAttachment || [],
            salesOrders: currentProject?.salesOrders || [],
            isInvoiced: !!currentProject?.isInvoiced,
            createdBy: currentProject?.createdBy || actorName,
            updatedBy: actorName,
            customDetails: window.PMSettings?.collectCustomFieldValues?.("project", projectCustomFieldsContainer) || currentProject?.customDetails || []
        };
    }

function getSalesOrderPayload() {
    const currentSo = getCurrentSalesOrder();
    const activePurchaseOrders = getActiveSalesOrderPurchaseOrders();

const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
return {
    soId: currentEditingSalesOrderId || `SO-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    soNumber: soNumberInput.value.trim(),
    prebill: soPrebillInput.value,
    orderStatus: soStatusInput.value,
    salesPerson: soSalesPersonInput.value.trim(),
priority: currentSo?.priority || currentProject?.priority || "normal",
        salesPerson: soSalesPersonInput.value.trim(),
        psaName: soPsaNameInput.value.trim(),
        ebsShipDate: soEbsShipDateInput.value,
        inHandsDate: soInHandsDateInput.value,
        desiredFreightMargin: soDesiredFreightMarginInput.value,
        invoiceDate: soInvoiceDateInput.value,
        invoiceNumber: soInvoiceNumberInput.value.trim(),
        clientName: soClientNameInput.value.trim(),
        clientAccount: soClientAccountInput.value.trim(),
        clientEmail: soClientEmailInput.value.trim(),
        clientPO: soClientPoInput.value.trim(),
        mppo: soMppoInput.value.trim(),
        ebsSubTotal: soEbsSubTotalInput.value,
        freightCharge: soFreightChargeInput.value,
        otherRevenue: soOtherRevenueInput.value,
        salesOrderAttachment: currentSo?.salesOrderAttachment || [],
        salesOrderHistory: currentSo?.salesOrderHistory || [],
        salesOrderRemarks: currentSo?.salesOrderRemarks || [],
        purchaseOrders: activePurchaseOrders,
        createdBy: currentSo?.createdBy || actorName,
        updatedBy: actorName,
        createdAt: currentSo?.createdAt,
        customDetails: window.PMSettings?.collectCustomFieldValues?.("salesOrder", salesOrderCustomFieldsContainer) || currentSo?.customDetails || []
    };
}

    function getPurchaseOrderPayload() {
        const currentPo = getCurrentPurchaseOrder();

        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        return {
            vendorPO: poVendorPoInput.value.trim(),
            vendorName: poVendorNameInput.value.trim(),
            itemDescriptions: poItemDescriptionsInput.value.trim(),
            poType: poPoTypeInput.value,
            storage: poStorageInput.value,
            shipDate: poShipDateInput.value,
            inHandsDate: poInHandsDateInput.value,
            poStatus: poStatusInput.value,
            shipmentStatus: poShipmentStatusInput.value.trim(),
            shipmentNotification: poShipmentNotificationInput.value,
            shippingMethod: poShippingMethodInput.value.trim(),
shipToAddress:
    currentPo?.shippingAddressList?.length
        ? currentPo.shippingAddressList.map(item => item.text).join("\n")
        : poShipToAddressInput.value.trim(),

poNotes: currentPo?.poNotes || [],

trackingNumbers:
    currentPo?.trackingNumbersList?.length
        ? currentPo.trackingNumbersList.map(item => item.text).filter(Boolean)
        : poTrackingNumbersInput.value
            .split("\n")
            .map(v => v.trim())
            .filter(Boolean),

trackingNumbersList: currentPo?.trackingNumbersList || [],
shippingAddressList: currentPo?.shippingAddressList || [],

vendorPOCost: poVendorPoCostInput.value,

            freightEstimate: poFreightEstimateInput.value,
            freightMarkedUp: poFreightMarkedUpInput.value,
            royalty: poRoyaltyInput.value,
            rebate: poRebateInput.value,
            artCharge: poArtChargeInput.value,
            vasCharge: poVasChargeInput.value,
            otherCharge: poOtherChargeInput.value,
            purchaseOrderAttachment: currentPo?.purchaseOrderAttachment || [],
            purchaseOrderHistory: currentPo?.purchaseOrderHistory || [],
            createdBy: currentPo?.createdBy || actorName,
            updatedBy: actorName,
            createdAt: currentPo?.createdAt,
            customDetails: window.PMSettings?.collectCustomFieldValues?.("purchaseOrder", purchaseOrderCustomFieldsContainer) || currentPo?.customDetails || []
        };
    }

    function fillProjectSummaryFields() {
        const totals = ProjectsDB.calcProjectTotals(currentProject || { salesOrders: [] });
        projectTotalEbsSubtotalDisplay.value = formatMoney(totals.totalEbsSubTotal);
        projectTotalFreightChargeDisplay.value = formatMoney(totals.totalFreightCharge);
        projectAverageMarginDisplay.value = formatPercent(totals.averageMargin);
        projectTotalCogsDisplay.value = formatMoney(totals.totalCOGS);
    }

    function fillSalesOrderSummaryFields() {
        const so = getCurrentSalesOrder();
        const totals = ProjectsDB.calcSalesOrderTotals(so || { purchaseOrders: [] });

        soSlaDisplay.value = so ? (so.sla || ProjectsDB.getSalesOrderSlaLabel(so.ebsShipDate)) : "No EBS Date";

        soTotalRevenueDisplay.value = formatMoney(totals.totalRevenue);
        soTotalVendorPoCostDisplay.value = formatMoney(totals.totalVendorPOCost);
        soTotalFreightEstimateDisplay.value = formatMoney(totals.totalFreightEstimate);
        soTotalRoyaltyDisplay.value = formatMoney(totals.totalRoyalty);
        soTotalRebateDisplay.value = formatMoney(totals.totalRebate);
        soTotalArtChargeDisplay.value = formatMoney(totals.totalArtCharge);
        soTotalVasChargeDisplay.value = formatMoney(totals.totalVASCharge);
        soTotalOtherChargeDisplay.value = formatMoney(totals.totalOtherCharge);
        soTotalCogsDisplay.value = formatMoney(totals.totalCOGS);
        soGrossMarginDisplay.value = formatMoney(totals.grossMargin);
        soGmPreFreightDisplay.value = formatPercent(totals.gmPreFreight);
        soGmWithFreightDisplay.value = formatPercent(totals.gmWithFreight);
        soStartingMarginDisplay.value = formatPercent(totals.startingMargin);
        soMarginDifferenceDisplay.value = formatPercent(totals.marginDifference);
    }

function resetProjectModal() {
    currentEditingProjectId = null;
    currentEditingSalesOrderId = null;
    currentEditingPurchaseOrderId = null;
    draftSalesOrderPurchaseOrders = [];

    currentProject = {
        projectId: "",
        opportunityName: "",
        priority: "normal",
        orderType: "full",
        orderDate: "",
        orderStatus: "New Order Entry",
        orderRemarks: [],
        orderHistory: [],
        projectAttachment: [],
        salesOrders: [],
        isInvoiced: false
    };

    projectModalTitle.textContent = "New Project";
    deleteProjectBtn.style.display = "none";

    projectIdInput.value = "";
    projectOpportunityNameInput.value = "";
    projectPriorityInput.value = "normal";
    projectOrderTypeInput.value = "full";
    projectOrderDateInput.value = "";
    projectOrderStatusInput.value = "New Order Entry";
    window.PMSettings?.renderCustomFields?.("project", projectCustomFieldsContainer, []);

    renderProjectSalesOrdersTable();
    fillProjectSummaryFields();
}

    function openNewProjectModal() {
        resetProjectModal();
        projectModal.classList.remove("hidden");
        projectIdInput.focus();
    }

    function openEditProjectModal(projectId) {
        const project = ProjectsDB.getProjectById(projectId);
        if (!project) return;

        currentEditingProjectId = projectId;
        currentProject = clone(project);
        ensureProjectShape(currentProject);

        projectModalTitle.textContent = "Edit Project";
        deleteProjectBtn.style.display = "inline-block";

        projectIdInput.value = currentProject.projectId || "";
        projectOpportunityNameInput.value = currentProject.opportunityName || "";
        window.PMSettings?.ensureSelectValue?.("projectPriority", currentProject.priority || "normal");
        projectPriorityInput.value = currentProject.priority || "normal";
        window.PMSettings?.ensureSelectValue?.("projectOrderType", currentProject.orderType || "full");
        projectOrderTypeInput.value = currentProject.orderType || "full";
        projectOrderDateInput.value = currentProject.orderDate || "";
        window.PMSettings?.ensureSelectValue?.("projectOrderStatus", currentProject.orderStatus || "New Order Entry");
        projectOrderStatusInput.value = currentProject.orderStatus || "New Order Entry";
        window.PMSettings?.renderCustomFields?.("project", projectCustomFieldsContainer, currentProject.customDetails || []);

        renderProjectSalesOrdersTable();
        fillProjectSummaryFields();

        projectModal.classList.remove("hidden");
        projectIdInput.focus();
    }

    function closeProjectModal() {
        projectModal.classList.add("hidden");
        resetProjectModal();
    }

    function renderProjectSalesOrdersTable() {
        projectSalesOrdersBody.innerHTML = "";

        const salesOrders = Array.isArray(currentProject?.salesOrders) ? currentProject.salesOrders : [];
        if (!salesOrders.length) {
            projectSalesOrdersEmpty.style.display = "block";
            return;
        }

        projectSalesOrdersEmpty.style.display = "none";

        salesOrders.forEach(so => {
            const totals = ProjectsDB.calcSalesOrderTotals(so);
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${escapeHtml(so.soNumber || "-")}</td>
                <td>${escapeHtml(so.clientName || "-")}</td>
                <td>${escapeHtml(formatMoney(so.ebsSubTotal))}</td>
                <td>${escapeHtml(formatMoney(so.freightCharge))}</td>
                <td>${escapeHtml(formatMoney(totals.totalCOGS))}</td>
                <td>${escapeHtml(formatPercent(totals.gmWithFreight))}</td>
                <td>${escapeHtml(formatDate(so.inHandsDate))}</td>
                <td>
                    <button type="button" class="project-row-icon-btn" data-so-id="${escapeHtml(so.soId)}">
                        <i class="fas fa-pen"></i>
                    </button>
                </td>
            `;
            projectSalesOrdersBody.appendChild(tr);
        });

        projectSalesOrdersBody.querySelectorAll(".project-row-icon-btn").forEach(btn => {
            btn.addEventListener("click", () => openEditSalesOrderModal(btn.dataset.soId));
        });
    }

    function saveProject() {
        const payload = getProjectPayload();

        if (!payload.projectId) {
            projectIdInput.focus();
            return;
        }

        if (!payload.opportunityName) {
            projectOpportunityNameInput.focus();
            return;
        }

        const duplicate = ProjectsDB.getProjects().find(
            p => p.projectId === payload.projectId && p.projectId !== currentEditingProjectId
        );
        if (duplicate) {
            projectIdInput.focus();
            return;
        }

        if (currentEditingProjectId) {
            const existing = ProjectsDB.getProjectById(currentEditingProjectId) || {};
            addEntityFieldDiffs(payload, "orderHistory", [
                { label: "Project ID", before: existing.projectId, after: payload.projectId },
                { label: "Opportunity Name", before: existing.opportunityName, after: payload.opportunityName },
                { label: "Priority", before: existing.priority, after: payload.priority },
                { label: "Order Type", before: existing.orderType, after: payload.orderType },
                { label: "Order Date", before: existing.orderDate, after: payload.orderDate },
                { label: "Order Status", before: existing.orderStatus, after: payload.orderStatus }
            ]);
            addTimedHistoryItem(payload, "orderHistory", "Project updated", "auto");
            ProjectsDB.updateProject(currentEditingProjectId, payload);
        } else {
            addTimedHistoryItem(payload, "orderHistory", "Project created", "auto");
            ProjectsDB.createProject(payload);
        }

        closeProjectModal();
        renderProjects();
    }

    function deleteCurrentProject() {
        if (!currentEditingProjectId) return;
        ProjectsDB.deleteProject(currentEditingProjectId);
        expandedProjectIds.delete(currentEditingProjectId);
        closeProjectModal();
        renderProjects();
    }

function resetSalesOrderModal() {
    currentEditingSalesOrderId = null;
    currentEditingPurchaseOrderId = null;
    draftSalesOrderPurchaseOrders = [];
    salesOrderModalTitle.textContent = "New Sales Order";
    deleteSalesOrderBtn.style.display = "none";

        soNumberInput.value = "";
        soPrebillInput.value = "no";
soStatusInput.value = "New Order Entry";
        soSalesPersonInput.value = "";
        soPsaNameInput.value = "";
        soEbsShipDateInput.value = "";
        soInHandsDateInput.value = "";
        soDesiredFreightMarginInput.value = "";
        soInvoiceDateInput.value = "";
        soInvoiceNumberInput.value = "";

        soClientNameInput.value = "";
        soClientAccountInput.value = "";
        soClientEmailInput.value = "";
        soClientPoInput.value = "";
        soMppoInput.value = "";

        soEbsSubTotalInput.value = "";
        soFreightChargeInput.value = "";
        soOtherRevenueInput.value = "";
        window.PMSettings?.renderCustomFields?.("salesOrder", salesOrderCustomFieldsContainer, []);

        renderSalesOrderPurchaseOrdersTable();
        fillSalesOrderSummaryFields();
    }

    function openNewSalesOrderModal() {
        resetSalesOrderModal();
        salesOrderModal.classList.remove("hidden");
        soNumberInput.focus();
    }

    function openEditSalesOrderModal(soId) {
        const so = resolveSalesOrderFromProject(currentProject, soId);
        if (!so) return;

        currentEditingSalesOrderId = soId;
        salesOrderModalTitle.textContent = "Edit Sales Order";
        deleteSalesOrderBtn.style.display = "inline-block";

        soNumberInput.focus();
        soNumberInput.value = so.soNumber || "";
        window.PMSettings?.ensureSelectValue?.("salesOrderPrebill", so.prebill || "no");
        soPrebillInput.value = so.prebill || "no";
window.PMSettings?.ensureSelectValue?.("salesOrderStatus", so.orderStatus || "New Order Entry");
soStatusInput.value = so.orderStatus || "New Order Entry";
        soSalesPersonInput.value = so.salesPerson || "";
        soPsaNameInput.value = so.psaName || "";
        soEbsShipDateInput.value = so.ebsShipDate || "";
        soInHandsDateInput.value = so.inHandsDate || "";
        soDesiredFreightMarginInput.value = so.desiredFreightMargin ?? "";
        soInvoiceDateInput.value = so.invoiceDate || "";
        soInvoiceNumberInput.value = so.invoiceNumber || "";

        soClientNameInput.value = so.clientName || "";
        soClientAccountInput.value = so.clientAccount || "";
        soClientEmailInput.value = so.clientEmail || "";
        soClientPoInput.value = so.clientPO || "";
        soMppoInput.value = so.mppo || "";

        soEbsSubTotalInput.value = so.ebsSubTotal ?? "";
        soFreightChargeInput.value = so.freightCharge ?? "";
        soOtherRevenueInput.value = so.otherRevenue ?? "";
        window.PMSettings?.renderCustomFields?.("salesOrder", salesOrderCustomFieldsContainer, so.customDetails || []);

        renderSalesOrderPurchaseOrdersTable();
        fillSalesOrderSummaryFields();

        salesOrderModal.classList.remove("hidden");
        soNumberInput.focus();
    }

    function closeSalesOrderModal() {
        salesOrderModal.classList.add("hidden");
        resetSalesOrderModal();
    }

function saveSalesOrder() {
    const payload = getSalesOrderPayload();

    if (!payload.soNumber) {
        soNumberInput.focus();
        return;
    }

    payload.sla = ProjectsDB.getSalesOrderSlaLabel(payload.ebsShipDate);

    if (currentEditingSalesOrderId) {
        const idx = currentProject.salesOrders.findIndex(so => so.soId === currentEditingSalesOrderId);
        if (idx === -1) return;

        const existing = currentProject.salesOrders[idx];

        const updated = ProjectsDB.createSalesOrder({
            ...payload,
            salesOrderRemarks: existing.salesOrderRemarks || [],
            salesOrderAttachment: existing.salesOrderAttachment || [],
            salesOrderHistory: existing.salesOrderHistory || [],
            purchaseOrders: payload.purchaseOrders || existing.purchaseOrders || [],
            createdAt: existing.createdAt
        });

        addEntityFieldDiffs(updated, "salesOrderHistory", [
            { label: "SO Number", before: existing.soNumber, after: updated.soNumber },
            { label: "Pre-bill", before: existing.prebill, after: updated.prebill },
            { label: "Order Status", before: existing.orderStatus, after: updated.orderStatus },
            { label: "Sales Person", before: existing.salesPerson, after: updated.salesPerson },
            { label: "PSA Name", before: existing.psaName, after: updated.psaName },
            { label: "EBS Ship Date", before: existing.ebsShipDate, after: updated.ebsShipDate },
            { label: "In Hands Date", before: existing.inHandsDate, after: updated.inHandsDate },
            { label: "Invoice Date", before: existing.invoiceDate, after: updated.invoiceDate },
            { label: "Invoice Number", before: existing.invoiceNumber, after: updated.invoiceNumber },
            { label: "Client Name", before: existing.clientName, after: updated.clientName },
            { label: "Client Account", before: existing.clientAccount, after: updated.clientAccount }
        ]);
        addTimedHistoryItem(updated, "salesOrderHistory", "Sales Order updated", "auto");
        currentProject.salesOrders[idx] = updated;
    } else {
        const created = ProjectsDB.createSalesOrder(payload);
        addTimedHistoryItem(created, "salesOrderHistory", "Sales Order created", "auto");
        currentProject.salesOrders.push(created);
    }

    if (currentEditingProjectId) {
        ProjectsDB.updateProject(currentEditingProjectId, currentProject);
    }

    draftSalesOrderPurchaseOrders = [];
    currentEditingPurchaseOrderId = null;

    renderProjectSalesOrdersTable();
    fillProjectSummaryFields();
    renderProjects();
    closeSalesOrderModal();
}

    function deleteCurrentSalesOrder() {
        if (!currentEditingSalesOrderId) return;
        currentProject.salesOrders = currentProject.salesOrders.filter(so => so.soId !== currentEditingSalesOrderId);

                if (currentEditingProjectId) {
            ProjectsDB.updateProject(currentEditingProjectId, currentProject);
        }

        renderProjectSalesOrdersTable();
        fillProjectSummaryFields();
        renderProjects();
        closeSalesOrderModal();
    }

function renderSalesOrderPurchaseOrdersTable() {
    salesOrderPurchaseOrdersBody.innerHTML = "";

    const purchaseOrders = getActiveSalesOrderPurchaseOrders();

    if (!purchaseOrders.length) {
        salesOrderPurchaseOrdersEmpty.style.display = "block";
        return;
    }

        salesOrderPurchaseOrdersEmpty.style.display = "none";

        purchaseOrders.forEach(po => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${escapeHtml(po.vendorPO || "-")}</td>
                <td>${escapeHtml(po.vendorName || "-")}</td>
                <td>${escapeHtml(formatDate(po.shipDate))}</td>
                <td>${escapeHtml(formatDate(po.inHandsDate))}</td>
                <td>${escapeHtml(po.poStatus || "-")}</td>
                <td>${escapeHtml(formatMoney(po.vendorPOCost))}</td>
                <td>
                    <button type="button" class="project-row-icon-btn" data-po-id="${escapeHtml(po.poId)}">
                        <i class="fas fa-pen"></i>
                    </button>
                </td>
            `;
            salesOrderPurchaseOrdersBody.appendChild(tr);
        });

        salesOrderPurchaseOrdersBody.querySelectorAll(".project-row-icon-btn").forEach(btn => {
            btn.addEventListener("click", () => openEditPurchaseOrderModal(btn.dataset.poId));
        });
    }

function resetPurchaseOrderModal() {
    currentEditingPurchaseOrderId = null;
    purchaseOrderModalTitle.textContent = "New Purchase Order";
    deletePurchaseOrderBtn.style.display = "none";

    poVendorPoInput.value = "";
    poVendorNameInput.value = "";
    poItemDescriptionsInput.value = "";
    poPoTypeInput.value = "Blanks";
    poStorageInput.value = "no";
    poShipDateInput.value = "";
    poInHandsDateInput.value = "";
    poStatusInput.value = "Pending Confirmation";
    poShipmentStatusInput.value = "";
    poShipmentNotificationInput.value = "no";
    poShippingMethodInput.value = "";
    poShipToAddressInput.value = "";
    poTrackingNumbersInput.value = "";
    poVendorPoCostInput.value = "";
    poFreightEstimateInput.value = "";
    poFreightMarkedUpInput.value = "";
    poRoyaltyInput.value = "";
    poRebateInput.value = "";
    poArtChargeInput.value = "";
    poVasChargeInput.value = "";
    poOtherChargeInput.value = "";
    window.PMSettings?.renderCustomFields?.("purchaseOrder", purchaseOrderCustomFieldsContainer, []);
}

function openNewPurchaseOrderModal() {
    resetPurchaseOrderModal();
    purchaseOrderModal.classList.remove("hidden");
    poVendorPoInput.focus();
}

function openEditPurchaseOrderModal(poId) {
    let resolved = resolvePurchaseOrderFromProject(currentProject, currentEditingSalesOrderId, poId);

    if (!resolved?.purchaseOrder && poId) {
        for (const so of currentProject?.salesOrders || []) {
            const purchaseOrder = (so.purchaseOrders || []).find(item => String(item.poId) === String(poId));
            if (purchaseOrder) {
                resolved = { salesOrder: so, purchaseOrder };
                break;
            }
        }
    }

    const po = resolved?.purchaseOrder || null;
    if (!po) return;

    if (resolved?.salesOrder?.soId) {
        currentEditingSalesOrderId = resolved.salesOrder.soId;
    }
    currentEditingPurchaseOrderId = poId;
    purchaseOrderModalTitle.textContent = "Edit Purchase Order";
    deletePurchaseOrderBtn.style.display = "inline-block";

    poVendorPoInput.value = po.vendorPO || "";
    poVendorNameInput.value = po.vendorName || "";
    poItemDescriptionsInput.value = po.itemDescriptions || "";
    window.PMSettings?.ensureSelectValue?.("purchaseOrderType", po.poType || "Blanks");
    poPoTypeInput.value = po.poType || "Blanks";
    window.PMSettings?.ensureSelectValue?.("purchaseOrderStorage", po.storage || "no");
    poStorageInput.value = po.storage || "no";
    poShipDateInput.value = po.shipDate || "";
    poInHandsDateInput.value = po.inHandsDate || "";
    window.PMSettings?.ensureSelectValue?.("purchaseOrderStatus", po.poStatus || "Pending Confirmation");
    poStatusInput.value = po.poStatus || "Pending Confirmation";
    poShipmentStatusInput.value = po.shipmentStatus || "";
    window.PMSettings?.ensureSelectValue?.("purchaseOrderShipmentNotification", po.shipmentNotification || "no");
    poShipmentNotificationInput.value = po.shipmentNotification || "no";
    poShippingMethodInput.value = po.shippingMethod || "";
    poShipToAddressInput.value =
        po.shippingAddressList?.length
            ? po.shippingAddressList.map(item => item.text).join("\n")
            : (po.shipToAddress || "");
    poTrackingNumbersInput.value =
        po.trackingNumbersList?.length
            ? po.trackingNumbersList.map(item => item.text).join("\n")
            : ((po.trackingNumbers || []).join("\n"));
    poVendorPoCostInput.value = po.vendorPOCost ?? "";
    poFreightEstimateInput.value = po.freightEstimate ?? "";
    poFreightMarkedUpInput.value = po.freightMarkedUp ?? "";
    poRoyaltyInput.value = po.royalty ?? "";
    poRebateInput.value = po.rebate ?? "";
    poArtChargeInput.value = po.artCharge ?? "";
    poVasChargeInput.value = po.vasCharge ?? "";
    poOtherChargeInput.value = po.otherCharge ?? "";
    window.PMSettings?.renderCustomFields?.("purchaseOrder", purchaseOrderCustomFieldsContainer, po.customDetails || []);

    purchaseOrderModal.classList.remove("hidden");
    poVendorPoInput.focus();
}

function closePurchaseOrderModal() {
    purchaseOrderModal.classList.add("hidden");
    resetPurchaseOrderModal();
}

   function savePurchaseOrder() {
    const payload = getPurchaseOrderPayload();

    if (!payload.vendorPO) {
        poVendorPoInput.focus();
        return;
    }

    const so = getCurrentSalesOrder();
    const purchaseOrders = getActiveSalesOrderPurchaseOrders();

    if (currentEditingPurchaseOrderId) {
        const idx = purchaseOrders.findIndex(po => po.poId === currentEditingPurchaseOrderId);
        if (idx === -1) return;

        const existing = purchaseOrders[idx];
        const updated = ProjectsDB.createPurchaseOrder({
    ...payload,
    poId: existing.poId,
    poNotes: existing.poNotes || [],
    purchaseOrderAttachment: existing.purchaseOrderAttachment || [],
    purchaseOrderHistory: existing.purchaseOrderHistory || [],
    trackingNumbersList: payload.trackingNumbersList || existing.trackingNumbersList || [],
    shippingAddressList: payload.shippingAddressList || existing.shippingAddressList || [],
    createdAt: existing.createdAt
});

        addEntityFieldDiffs(updated, "purchaseOrderHistory", [
            { label: "Vendor PO", before: existing.vendorPO, after: updated.vendorPO },
            { label: "Vendor Name", before: existing.vendorName, after: updated.vendorName },
            { label: "Item Descriptions", before: existing.itemDescriptions, after: updated.itemDescriptions },
            { label: "PO Type", before: existing.poType, after: updated.poType },
            { label: "Ship Date", before: existing.shipDate, after: updated.shipDate },
            { label: "In Hands Date", before: existing.inHandsDate, after: updated.inHandsDate },
            { label: "PO Status", before: existing.poStatus, after: updated.poStatus },
            { label: "Shipment Status", before: existing.shipmentStatus, after: updated.shipmentStatus },
            { label: "Shipping Method", before: existing.shippingMethod, after: updated.shippingMethod },
            { label: "Ship To Address", before: existing.shipToAddress, after: updated.shipToAddress }
        ]);
        addTimedHistoryItem(updated, "purchaseOrderHistory", "Purchase Order updated", "auto");
        purchaseOrders[idx] = updated;
    } else {
const created = ProjectsDB.createPurchaseOrder({
    ...payload,
    trackingNumbersList: payload.trackingNumbersList || [],
    shippingAddressList: payload.shippingAddressList || []
});
        addTimedHistoryItem(created, "purchaseOrderHistory", "Purchase Order created", "auto");
        purchaseOrders.push(created);
    }

    if (so && currentEditingProjectId) {
        ProjectsDB.updateProject(currentEditingProjectId, currentProject);
    }

    renderSalesOrderPurchaseOrdersTable();
    fillSalesOrderSummaryFields();
    renderProjectSalesOrdersTable();
    fillProjectSummaryFields();
    renderProjects();
    closePurchaseOrderModal();
}

function deleteCurrentPurchaseOrder() {
    if (!currentEditingPurchaseOrderId) return;

    const so = getCurrentSalesOrder();
    const purchaseOrders = getActiveSalesOrderPurchaseOrders();
    const filtered = purchaseOrders.filter(po => po.poId !== currentEditingPurchaseOrderId);

    if (so) {
        so.purchaseOrders = filtered;
        if (currentEditingProjectId) {
            ProjectsDB.updateProject(currentEditingProjectId, currentProject);
        }
    } else {
        draftSalesOrderPurchaseOrders = filtered;
    }

    renderSalesOrderPurchaseOrdersTable();
    fillSalesOrderSummaryFields();
    renderProjectSalesOrdersTable();
    fillProjectSummaryFields();
    renderProjects();
    closePurchaseOrderModal();
}

function openNotesModal(title, targetEntity, fieldName, options = {}) {
    currentListTarget = {
        entity: targetEntity,
        fieldName,
        historyEntity: options.historyEntity || null,
        historyField: options.historyField || null,
        historyText: options.historyText || null
    };

    notesListModalTitle.textContent = title;
    notesListTextarea.value = "";
    renderNotesList();
    notesListModal.classList.remove("hidden");
    notesListTextarea.focus();
}

    function renderNotesList() {
        notesListItems.innerHTML = "";
        if (!currentListTarget) return;

        ProjectsDB.ensureArrayField(currentListTarget.entity, currentListTarget.fieldName);
        const items = currentListTarget.entity[currentListTarget.fieldName];

        if (!items.length) {
            notesListItems.innerHTML = `<div class="empty-text">No notes yet.</div>`;
            return;
        }

        items.forEach(item => {
            const div = document.createElement("div");
            div.className = "note-card";
            div.innerHTML = `
                <div class="note-card-text">${escapeHtml(item.text || "")}</div>
                <div class="note-card-meta">${escapeHtml(formatDateTime(item.createdAt))} • ${escapeHtml(item.type || "manual")}${item.userName ? ` • by ${escapeHtml(item.userName)}` : ""}</div>
            `;
            notesListItems.appendChild(div);
        });
    }

function saveNoteItem() {
    if (!currentListTarget) return;

    const noteText = notesListTextarea.value.trim();
    if (!noteText) {
        notesListTextarea.focus();
        return;
    }

    ProjectsDB.ensureArrayField(currentListTarget.entity, currentListTarget.fieldName);
    currentListTarget.entity[currentListTarget.fieldName].unshift(
        ProjectsDB.createListItem(noteText, "manual")
    );

    if (currentListTarget.historyEntity && currentListTarget.historyField && currentListTarget.historyText) {
        addTimedHistoryItem(
            currentListTarget.historyEntity,
            currentListTarget.historyField,
            currentListTarget.historyText,
            "manual"
        );
    }

    persistCurrentProjectState();
    notesListTextarea.value = "";
    renderNotesList();
    renderProjects();
}

function closeNotesModal() {
    notesListModal.classList.add("hidden");
    currentListTarget = null;
}

function openAttachmentsModal(title, targetEntity, fieldName, options = {}) {
    currentAttachmentTarget = {
        entity: targetEntity,
        fieldName,
        historyEntity: options.historyEntity || null,
        historyField: options.historyField || null,
        historyText: options.historyText || null
    };

    attachmentsModalTitle.textContent = title;
    attachmentInput.value = "";
    renderAttachmentsList();
    attachmentsModal.classList.remove("hidden");
}

function renderAttachmentsList() {
    attachmentsList.innerHTML = "";
    if (!currentAttachmentTarget) return;

    ProjectsDB.ensureArrayField(currentAttachmentTarget.entity, currentAttachmentTarget.fieldName);
    const items = currentAttachmentTarget.entity[currentAttachmentTarget.fieldName];

    attachmentsList.classList.add("attachments-list-scroll");
    attachmentsList.classList.toggle("attachments-scroll-active", items.length > 4);

    if (!items.length) {
        attachmentsList.innerHTML = `<div class="empty-text">No attachments yet.</div>`;
        return;
    }

    items.forEach((item, index) => {
        const div = document.createElement("div");
        div.className = "note-card";
        div.innerHTML = `
            <div class="attachment-item-row">
                <div class="attachment-item-main">
                    <div class="note-card-text">${escapeHtml(item.name || item.text || "")}</div>
                    <div class="note-card-meta">${escapeHtml(formatDateTime(item.createdAt))}</div>
                </div>

                <div class="attachment-item-actions">
                    ${
                        item.dataUrl
                            ? `<a
                                   class="entity-icon-btn attachment-download-btn"
                                   href="${item.dataUrl}"
                                   download="${escapeHtml(item.name || "attachment")}"
                                   title="Download"
                               >
                                   ⬇
                               </a>`
                            : `<span class="attachment-no-download">Re-upload</span>`
                    }

                    <button
                        type="button"
                        class="entity-icon-btn attachment-delete-btn"
                        data-index="${index}"
                        title="Delete"
                    >
                        🗑
                    </button>
                </div>
            </div>
        `;

        attachmentsList.appendChild(div);

        const deleteBtn = div.querySelector(".attachment-delete-btn");
        deleteBtn?.addEventListener("click", () => deleteAttachment(index));
    });
}

function showMiniStatusPopup(title, message) {
    const modal = document.getElementById("import-status-modal");
    const titleEl = document.getElementById("import-status-title");
    const messageEl = document.getElementById("import-status-message");
    if (!modal || !titleEl || !messageEl) {
        window.alert(message || title || "Done.");
        return;
    }
    titleEl.textContent = title || "Status";
    messageEl.textContent = message || "Completed.";
    modal.classList.remove("hidden");
}

function uploadAttachment() {
    if (!currentAttachmentTarget) return;

    const file = attachmentInput.files?.[0];
    if (!file) {
        attachmentInput.focus();
        showMiniStatusPopup("Upload failed", "Please choose a file first.");
        return;
    }

    const reader = new FileReader();

    reader.onload = function(event) {
        try {
            ProjectsDB.ensureArrayField(currentAttachmentTarget.entity, currentAttachmentTarget.fieldName);

            currentAttachmentTarget.entity[currentAttachmentTarget.fieldName].unshift({
                name: file.name,
                text: file.name,
                createdAt: new Date().toISOString(),
                type: "manual",
                fileType: file.type || "",
                fileSize: file.size || 0,
                dataUrl: event.target?.result || ""
            });

            if (
                currentAttachmentTarget.historyEntity &&
                currentAttachmentTarget.historyField &&
                currentAttachmentTarget.historyText
            ) {
                addTimedHistoryItem(
                    currentAttachmentTarget.historyEntity,
                    currentAttachmentTarget.historyField,
                    `${currentAttachmentTarget.historyText}: ${file.name}`,
                    "manual"
                );
            }

            persistCurrentProjectState();
            attachmentInput.value = "";
            renderAttachmentsList();
            renderProjects();
            showMiniStatusPopup("Upload successful", `${file.name} was uploaded successfully.`);
        } catch (error) {
            console.error("Attachment upload failed", error);
            showMiniStatusPopup("Upload failed", error?.message || "The attachment could not be uploaded.");
        }
    };

    reader.onerror = function() {
        showMiniStatusPopup("Upload failed", `Could not read ${file.name}.`);
    };

    reader.readAsDataURL(file);
}

function deleteAttachment(index) {
    if (!currentAttachmentTarget) return;

    const items = currentAttachmentTarget.entity[currentAttachmentTarget.fieldName];
    if (!Array.isArray(items)) return;

    items.splice(index, 1);

    persistCurrentProjectState();
    renderAttachmentsList();
    renderProjects();
}


function closeAttachmentsModal() {
    attachmentsModal.classList.add("hidden");
    currentAttachmentTarget = null;
}

    function openHistoryModal(title, targetEntity, fieldName) {
        currentHistoryTarget = { entity: targetEntity, fieldName };
        historyListModalTitle.textContent = title;
        renderHistoryList();
        historyListModal.classList.remove("hidden");
    }

    function renderHistoryList() {
        historyListItems.innerHTML = "";
        if (!currentHistoryTarget) return;

        ProjectsDB.ensureArrayField(currentHistoryTarget.entity, currentHistoryTarget.fieldName);
        const items = currentHistoryTarget.entity[currentHistoryTarget.fieldName];

        if (!items.length) {
            historyListItems.innerHTML = `<div class="empty-text">No history yet.</div>`;
            return;
        }

        items.forEach(item => {
            const div = document.createElement("div");
            div.className = "note-card";
            div.innerHTML = `
                <div class="note-card-text">${escapeHtml(item.text || "")}</div>
                <div class="note-card-meta">${escapeHtml(formatDateTime(item.createdAt))} • ${escapeHtml(item.type || "auto")}${item.userName ? ` • by ${escapeHtml(item.userName)}` : ""}</div>
            `;
            historyListItems.appendChild(div);
        });
    }

    function openManualActivityModal(title, targetEntity, historyField) {
        currentManualActivityTarget = { entity: targetEntity, historyField };
        manualActivityEntryTitle.textContent = title;
        manualActivityEntryTextarea.value = "";
        manualActivityEntryModal.classList.remove("hidden");
        manualActivityEntryTextarea.focus();
    }

function saveManualActivityEntry() {
    if (!currentManualActivityTarget) return;

    const text = manualActivityEntryTextarea.value.trim();
    if (!text) {
        manualActivityEntryTextarea.focus();
        return;
    }

    ProjectsDB.ensureArrayField(currentManualActivityTarget.entity, currentManualActivityTarget.historyField);
    addTimedHistoryItem(currentManualActivityTarget.entity, currentManualActivityTarget.historyField, text, "manual");

    persistCurrentProjectState();

    manualActivityEntryTextarea.value = "";
    manualActivityEntryModal.classList.add("hidden");
    renderProjects();
}

function closeManualActivityModal() {
    manualActivityEntryModal.classList.add("hidden");
    currentManualActivityTarget = null;
}

function closeHistoryModal() {
    historyListModal.classList.add("hidden");
    currentHistoryTarget = null;
}

function closePoColumnsModal() {
    poColumnsModal.classList.add("hidden");
}

function openPoColumnsModal() {
    const activeKeys = ProjectsDB.getPoColumns();
    rebuildPoColumnsModal(activeKeys);
    poColumnsModal.classList.remove("hidden");
}

function getCurrentActivePoColumnKeysFromModal() {
    const activeList = document.getElementById("po-active-columns-list");
    if (!activeList) return [];
    return [...activeList.querySelectorAll(".po-column-item")]
        .map(item => item.dataset.key)
        .filter(Boolean);
}

function rebuildPoColumnsModal(activeKeys) {
    const allColumns = ProjectsDB.getAllPoColumnDefs();
    const activeColumns = activeKeys
        .map(key => allColumns.find(col => col.key === key))
        .filter(Boolean);

    const availableColumns = allColumns.filter(col => !activeKeys.includes(col.key));

    poColumnsOptions.innerHTML = `
    <div class="po-columns-builder-grid">
        <div class="po-columns-pane">
            <div class="po-columns-pane-title">Available Columns</div>
            <div id="po-available-columns-list" class="po-columns-list">
                ${availableColumns.map(column => `
                    <div class="po-column-item" data-key="${column.key}">
                        <span class="po-column-label">${column.label}</span>
                        <button type="button" class="po-column-add-btn" data-key="${column.key}" title="Add">+</button>
                    </div>
                `).join("")}
            </div>
        </div>

        <div class="po-columns-pane">
            <div class="po-columns-pane-title">Active Columns</div>
            <div id="po-active-columns-list" class="po-columns-list po-columns-list-active">
                ${activeColumns.map(column => `
                    <div class="po-column-item po-column-item-active" draggable="true" data-key="${column.key}">
                        <span class="po-column-drag">☰</span>
                        <span class="po-column-label">${column.label}</span>
                        <button type="button" class="po-column-remove-btn" data-key="${column.key}" title="Remove">✕</button>
                    </div>
                `).join("")}
            </div>
        </div>
    </div>
`;

    bindPoColumnsModalEvents();
}

function bindPoColumnsModalEvents() {
    poColumnsOptions.querySelectorAll(".po-column-add-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const key = btn.dataset.key;
            if (!key) return;

            const activeKeys = getCurrentActivePoColumnKeysFromModal();
            if (!activeKeys.includes(key)) activeKeys.push(key);

            rebuildPoColumnsModal(activeKeys);
        });
    });

    poColumnsOptions.querySelectorAll(".po-column-remove-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const key = btn.dataset.key;
            if (!key) return;

            const activeKeys = getCurrentActivePoColumnKeysFromModal().filter(item => item !== key);
            rebuildPoColumnsModal(activeKeys);
        });
    });

    const activeList = document.getElementById("po-active-columns-list");
    if (!activeList) return;

    let draggedItem = null;

    activeList.querySelectorAll(".po-column-item-active").forEach(item => {
        item.addEventListener("dragstart", () => {
            draggedItem = item;
            item.classList.add("is-dragging");
        });

        item.addEventListener("dragend", () => {
            item.classList.remove("is-dragging");
            draggedItem = null;
        });

        item.addEventListener("dragover", e => {
            e.preventDefault();
        });

        item.addEventListener("drop", e => {
            e.preventDefault();
            if (!draggedItem || draggedItem === item) return;

            const items = [...activeList.querySelectorAll(".po-column-item-active")];
            const draggedIndex = items.indexOf(draggedItem);
            const targetIndex = items.indexOf(item);

            if (draggedIndex < targetIndex) {
                activeList.insertBefore(draggedItem, item.nextSibling);
            } else {
                activeList.insertBefore(draggedItem, item);
            }
        });
    });

    activeList.addEventListener("dragover", e => {
        e.preventDefault();
    });
}


function getPoColumnDefsMap() {
    return new Map(ProjectsDB.getAllPoColumnDefs().map(col => [col.key, col]));
}

function getCurrentActivePoColumnKeysFromModal() {
    const activeList = document.getElementById("po-active-columns-list");
    if (!activeList) return [];
    return [...activeList.querySelectorAll(".po-column-chip")]
        .map(item => item.dataset.key)
        .filter(Boolean);
}

function rebuildPoColumnsModal(activeKeys) {
    const defsMap = getPoColumnDefsMap();
    const allColumns = ProjectsDB.getAllPoColumnDefs();

    const activeColumns = activeKeys
        .map(key => defsMap.get(key))
        .filter(Boolean);

    const inactiveColumns = allColumns.filter(col => !activeKeys.includes(col.key));

    poColumnsOptions.innerHTML = `
        <div class="po-columns-builder">
            <div class="po-columns-section">
                <div class="po-columns-section-title">Active Columns</div>
                <div id="po-active-columns-list" class="po-columns-list">
                    ${activeColumns.map(column => `
                        <div class="po-column-chip is-active" draggable="true" data-key="${column.key}">
                            <span class="po-column-drag-handle">☰</span>
                            <span class="po-column-label">${column.label}</span>
                            <button type="button" class="po-column-remove-btn" data-key="${column.key}" title="Remove">✕</button>
                        </div>
                    `).join("")}
                </div>
            </div>

            <div class="po-columns-section">
                <div class="po-columns-section-title">Available Columns</div>
                <div id="po-inactive-columns-list" class="po-columns-list">
                    ${inactiveColumns.map(column => `
                        <div class="po-column-chip" data-key="${column.key}">
                            <span class="po-column-label">${column.label}</span>
                            <button type="button" class="po-column-add-btn" data-key="${column.key}" title="Add">＋</button>
                        </div>
                    `).join("")}
                </div>
            </div>
        </div>
    `;

    bindPoColumnBuilderEvents();
}

function bindPoColumnBuilderEvents() {
    const activeList = document.getElementById("po-active-columns-list");
    const inactiveList = document.getElementById("po-inactive-columns-list");
    if (!activeList || !inactiveList) return;

    poColumnsOptions.querySelectorAll(".po-column-add-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const key = btn.dataset.key;
            if (!key) return;
            const activeKeys = getCurrentActivePoColumnKeysFromModal();
            if (!activeKeys.includes(key)) activeKeys.push(key);
            rebuildPoColumnsModal(activeKeys);
        });
    });

    poColumnsOptions.querySelectorAll(".po-column-remove-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const key = btn.dataset.key;
            if (!key) return;
            const activeKeys = getCurrentActivePoColumnKeysFromModal().filter(item => item !== key);
            rebuildPoColumnsModal(activeKeys);
        });
    });

    let draggedItem = null;

    activeList.querySelectorAll(".po-column-chip").forEach(item => {
        item.addEventListener("dragstart", () => {
            draggedItem = item;
            item.classList.add("is-dragging");
        });

        item.addEventListener("dragend", () => {
            item.classList.remove("is-dragging");
            draggedItem = null;
        });

        item.addEventListener("dragover", e => {
            e.preventDefault();
        });

        item.addEventListener("drop", e => {
            e.preventDefault();
            if (!draggedItem || draggedItem === item) return;

            const items = [...activeList.querySelectorAll(".po-column-chip")];
            const draggedIndex = items.indexOf(draggedItem);
            const targetIndex = items.indexOf(item);

            if (draggedIndex < targetIndex) {
                activeList.insertBefore(draggedItem, item.nextSibling);
            } else {
                activeList.insertBefore(draggedItem, item);
            }
        });
    });

    activeList.addEventListener("dragover", e => {
        e.preventDefault();
    });
}


function movePoColumn(index, direction) {
    const items = [...poColumnsOptions.querySelectorAll(".po-column-option-item")];
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= items.length) return;

    const currentItem = items[index];
    const targetItem = items[newIndex];
    if (!currentItem || !targetItem) return;

    if (direction < 0) {
        poColumnsOptions.insertBefore(currentItem, targetItem);
    } else {
        poColumnsOptions.insertBefore(targetItem, currentItem);
    }

    // Re-render modal to refresh button indexes while preserving state
    const currentState = [...poColumnsOptions.querySelectorAll(".po-column-option-item")].map(item => {
        const checkbox = item.querySelector('input[type="checkbox"]');
        const label = item.querySelector(".checkbox-item")?.textContent?.trim() || "";
        return {
            key: checkbox?.value || "",
            checked: !!checkbox?.checked,
            label
        };
    });

    const allColumns = ProjectsDB.getAllPoColumnDefs();

    poColumnsOptions.innerHTML = currentState.map((item, idx) => `
        <div class="po-column-option-item" data-column-key="${item.key}">
            <label class="checkbox-item">
                <input
                    type="checkbox"
                    value="${item.key}"
                    ${item.checked ? "checked" : ""}
                >
                ${(allColumns.find(col => col.key === item.key) || {}).label || item.label || item.key}
            </label>

            <div class="po-column-order-actions">
                <button
                    type="button"
                    class="btn-outline btn-xs po-col-move-up"
                    data-index="${idx}"
                    title="Move up"
                >
                    ↑
                </button>
                <button
                    type="button"
                    class="btn-outline btn-xs po-col-move-down"
                    data-index="${idx}"
                    title="Move down"
                >
                    ↓
                </button>
            </div>
        </div>
    `).join("");

    poColumnsOptions.querySelectorAll(".po-col-move-up").forEach(btn => {
        btn.addEventListener("click", () => movePoColumn(Number(btn.dataset.index), -1));
    });

    poColumnsOptions.querySelectorAll(".po-col-move-down").forEach(btn => {
        btn.addEventListener("click", () => movePoColumn(Number(btn.dataset.index), 1));
    });
}

function savePoColumns() {
    const selected = getCurrentActivePoColumnKeysFromModal();
    ProjectsDB.savePoColumns(selected.length ? selected : ProjectsDB.getDefaultPoColumns());
    closePoColumnsModal();
    renderProjects();
}

function getFilteredProjects() {
    const search = getUnifiedSearchValue();

    const selectedOpportunity = projectFilterOpportunity?.value || "";
    const selectedClientName = projectFilterClientName?.value || "";
    const selectedClientAccount = projectFilterClientAccount?.value || "";
    const selectedSalesPerson = projectFilterSalesPerson?.value || "";
    const selectedPsa = projectFilterPsa?.value || "";

const searchMode = !!search;
const showAll = searchMode || !!projectFilterShowAll?.checked;
const invoicedOnly = !showAll && !!projectFilterInvoiced?.checked;
const prebillOnly = !showAll && !!projectFilterPrebill?.checked;

    const doesProjectMatchSearch = (project) => {
        if (!search) return true;
        return getProjectSearchIndex(project).includes(search);
    };

    return ProjectsDB.getProjects().reduce((results, project) => {
        const sourceSalesOrders = Array.isArray(project.salesOrders) ? project.salesOrders : [];

        const matchesOpportunity =
            !selectedOpportunity ||
            String(project.opportunityName || "") === selectedOpportunity;

        const matchesClientName =
            !selectedClientName ||
            sourceSalesOrders.some(so => String(so.clientName || "") === selectedClientName);

        const matchesClientAccount =
            !selectedClientAccount ||
            sourceSalesOrders.some(so => String(so.clientAccount || "") === selectedClientAccount);

        const matchesSalesPerson =
            !selectedSalesPerson ||
            sourceSalesOrders.some(so => String(so.salesPerson || "") === selectedSalesPerson);

        const matchesPsa =
            !selectedPsa ||
            sourceSalesOrders.some(so => String(so.psaName || "") === selectedPsa);

        if (!matchesOpportunity || !matchesClientName || !matchesClientAccount || !matchesSalesPerson || !matchesPsa) {
            return results;
        }

        const projectInvoiced = String(project.orderStatus || "").toLowerCase() === "invoiced";

let visibleSalesOrders = sourceSalesOrders.filter(so => {
    const soInvoiced = String(so.orderStatus || "").toLowerCase() === "invoiced";
    const soPrebillYes = String(so.prebill || "").trim().toLowerCase() === "yes";

    if (showAll) return true;
    if (prebillOnly) return soPrebillYes;
    if (invoicedOnly) return soInvoiced;
    return !soInvoiced;
});

        if (!doesProjectMatchSearch(project)) {
            return results;
        }

        if (searchMode) {
            visibleSalesOrders = sourceSalesOrders;
        }

       if (showAll) {
    // keep all matching projects
} else if (invoicedOnly) {
    if (!projectInvoiced && !visibleSalesOrders.length) {
        return results;
    }
} else if (!visibleSalesOrders.length) {
    return results;
}

        const clonedProject = clone(project);
        clonedProject.salesOrders = visibleSalesOrders;
        results.push(clonedProject);
        return results;
    }, []);
}

function populateProjectFilterDropdowns() {
    const projects = ProjectsDB.getProjects();

    const values = {
        opportunity: new Set(),
        clientName: new Set(),
        clientAccount: new Set(),
        salesPerson: new Set(),
        psa: new Set()
    };

    projects.forEach(project => {
        if (project.opportunityName) values.opportunity.add(project.opportunityName);

        (project.salesOrders || []).forEach(so => {
            if (so.clientName) values.clientName.add(so.clientName);
            if (so.clientAccount) values.clientAccount.add(so.clientAccount);
            if (so.salesPerson) values.salesPerson.add(so.salesPerson);
            if (so.psaName) values.psa.add(so.psaName);
        });
    });

    const fillSelect = (selectEl, setValues, defaultLabel) => {
        if (!selectEl) return;
        const currentValue = selectEl.value;
        const sorted = [...setValues].sort((a, b) => a.localeCompare(b));
        selectEl.innerHTML =
            `<option value="">${defaultLabel}</option>` +
            sorted.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("");
        selectEl.value = sorted.includes(currentValue) ? currentValue : "";
    };

    fillSelect(projectFilterOpportunity, values.opportunity, "All Opportunities");
    fillSelect(projectFilterClientName, values.clientName, "All Client Names");
    fillSelect(projectFilterClientAccount, values.clientAccount, "All Client Accounts");
    fillSelect(projectFilterSalesPerson, values.salesPerson, "All Sales Persons");
    fillSelect(projectFilterPsa, values.psa, "All PSA");
}

function getHierarchyPurchaseOrders(projectId, so) {
    const possibleSalesOrders = [];

    const pushSalesOrder = candidate => {
        if (!candidate) return;
        const key = candidate.soId || candidate.soNumber || JSON.stringify(candidate);
        if (!possibleSalesOrders.some(item => (item.soId || item.soNumber || JSON.stringify(item)) === key)) {
            possibleSalesOrders.push(candidate);
        }
    };

    pushSalesOrder(so);

    const storeProject = projectId ? ProjectsDB.getProjectById(projectId) : null;
    if (Array.isArray(storeProject?.salesOrders)) {
        storeProject.salesOrders.forEach(item => {
            if (
                (so?.soId && item.soId === so.soId) ||
                (so?.soNumber && item.soNumber === so.soNumber)
            ) {
                pushSalesOrder(item);
            }
        });
    }

    if (Array.isArray(currentProject?.salesOrders)) {
        currentProject.salesOrders.forEach(item => {
            if (
                (so?.soId && item.soId === so.soId) ||
                (so?.soNumber && item.soNumber === so.soNumber)
            ) {
                pushSalesOrder(item);
            }
        });
    }

    ProjectsDB.getProjects().forEach(project => {
        (Array.isArray(project?.salesOrders) ? project.salesOrders : []).forEach(item => {
            if (
                (so?.soId && item.soId === so.soId) ||
                (so?.soNumber && item.soNumber === so.soNumber)
            ) {
                pushSalesOrder(item);
            }
        });
    });

    const purchaseOrders = [];
    const seen = new Set();
    const pushPo = po => {
        if (!po) return;
        const key = po.poId || po.vendorPO || JSON.stringify(po);
        if (seen.has(key)) return;
        seen.add(key);
        purchaseOrders.push(po);
    };

    possibleSalesOrders.forEach(item => {
        [item?.purchaseOrders, item?.purchaseorders, item?.purchaseOrder, item?.poList, item?.pos].forEach(collection => {
            if (Array.isArray(collection)) collection.forEach(pushPo);
        });
    });

    const possibleProjects = [storeProject, currentProject, ...ProjectsDB.getProjects()].filter(Boolean);
    possibleProjects.forEach(project => {
        [project?.purchaseOrders, project?.purchaseorders, project?.purchaseOrder, project?.poList, project?.pos].forEach(collection => {
            if (!Array.isArray(collection)) return;
            collection.forEach(po => {
                const sameSalesOrder =
                    (so?.soId && (po.soId === so.soId || po.salesOrderId === so.soId)) ||
                    (so?.soNumber && (po.soNumber === so.soNumber || po.salesOrderNumber === so.soNumber));
                if (sameSalesOrder) pushPo(po);
            });
        });
    });

    return purchaseOrders;
}

function renderPoTable(projectId, so) {
    const selectedColumns = ProjectsDB.getPoColumns();
    const purchaseOrders = getHierarchyPurchaseOrders(projectId, so);

    const labels = {
        vendorPO: getFieldLabel("purchaseOrder", "vendorPO", "Vendor PO"),
        vendorName: getFieldLabel("purchaseOrder", "vendorName", "Vendor Name"),
        itemDescriptions: getFieldLabel("purchaseOrder", "itemDescriptions", "Items"),
        shipDate: getFieldLabel("purchaseOrder", "shipDate", "Ship Date"),
        inHandsDate: getFieldLabel("purchaseOrder", "inHandsDate", "In Hands Date"),
        poStatus: getFieldLabel("purchaseOrder", "poStatus", "PO Status"),
        vendorPOCost: getFieldLabel("purchaseOrder", "vendorPOCost", "Vendor PO Cost"),
        freightEstimate: getFieldLabel("purchaseOrder", "freightEstimate", "Freight Estimate"),
        freightMarkedUp: getFieldLabel("purchaseOrder", "freightMarkedUp", "Freight Marked Up"),
        shippingMethod: getFieldLabel("purchaseOrder", "shippingMethod", "Shipping Method")
    };

    const renderCell = (po, key) => {
        if (key === "vendorPOCost" || key === "freightEstimate" || key === "freightMarkedUp") {
            return escapeHtml(formatMoney(po[key]));
        }
        if (key === "shipDate" || key === "inHandsDate") {
            return escapeHtml(formatDate(po[key]));
        }
        if (Array.isArray(po[key])) {
            return escapeHtml(po[key].filter(Boolean).join(", ") || "-");
        }
        return escapeHtml(po[key] || "-");
    };

    if (!purchaseOrders.length) {
        return `<div class="project-empty-box">No purchase orders yet.</div>`;
    }

    return `
        <div class="po-table-controls">
            <button type="button" class="btn-outline btn-xs" id="po-columns-open-btn">
                Manage Column
            </button>
        </div>

        <div class="po-table-wrap">
            <table class="project-po-table">
                <thead>
                    <tr>
                        ${selectedColumns.map(col => `<th>${escapeHtml(labels[col] || col)}</th>`).join("")}
                        <th style="width:220px;">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    ${purchaseOrders.map(po => `
                        <tr>
                            ${selectedColumns.map(col => `<td>${renderCell(po, col)}</td>`).join("")}
                            <td>
                                <div class="entity-actions-row" data-level="po" data-project-id="${escapeHtml(projectId)}" data-so-id="${escapeHtml(so.soId)}" data-po-id="${escapeHtml(po.poId)}">
                                    <button type="button" class="entity-icon-btn" data-action="edit" title="Edit"><i class="fas fa-pen"></i></button>
                                    <button type="button" class="entity-icon-btn" data-action="notes" title="Comments"><i class="fas fa-note-sticky"></i></button>
                                    <button type="button" class="entity-icon-btn" data-action="attachment" title="Attachment"><i class="fas fa-paperclip"></i></button>
                                    <button type="button" class="entity-icon-btn" data-action="history" title="History"><i class="fas fa-clock-rotate-left"></i></button>
                                    <button type="button" class="entity-icon-btn" data-action="tracking" title="Tracking"><i class="fas fa-truck-fast"></i></button>
                                    <button type="button" class="entity-icon-btn" data-action="address" title="Address"><i class="fas fa-location-dot"></i></button>
                                    <button type="button" class="entity-icon-btn" data-action="manual-activity" title="Manual Activity"><i class="fas fa-keyboard"></i></button>
                                </div>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function renderSalesOrdersHierarchy(project) {
    const salesOrders = Array.isArray(project.salesOrders) ? project.salesOrders : [];

    if (!salesOrders.length) {
        return `<div class="project-empty-box">No sales orders yet.</div>`;
    }

    return salesOrders.map(so => {
        const expanded = expandedSalesOrderIds.has(so.soId);
        const totals = ProjectsDB.calcSalesOrderTotals(so);

        return `
            <div class="sales-order-hierarchy-card ${expanded ? "expanded" : ""}" data-so-card="${escapeHtml(so.soId)}" data-project-id="${escapeHtml(project.projectId)}" data-so-id="${escapeHtml(so.soId)}">
                <div class="sales-order-header" data-so-header="${escapeHtml(so.soId)}">
                    <div class="sales-order-left">
                        <button type="button" class="entity-expand-btn sales-order-expand-btn" data-so-toggle="${escapeHtml(so.soId)}" aria-label="Toggle sales order">
                            <i class="fas fa-chevron-down"></i>
                        </button>

                        <div class="sales-order-summary">
                            <div class="sales-order-header-left">
                                <span>${escapeHtml(getFieldLabel("salesOrder", "soNumber", "SO Number"))}: ${escapeHtml(so.soNumber || "-")}</span>
                                <span>|</span>
                                <span>${escapeHtml(so.clientName || "-")}</span>
                                <span>|</span>
                                <span>${escapeHtml(so.clientAccount || "-")}</span>
                            </div>

                            <div class="sales-order-header-center">
                                <span>${escapeHtml(getFieldLabel("salesOrder", "ebsSubTotal", "Sub Total"))}: ${escapeHtml(formatMoney(so.ebsSubTotal || 0))}</span>
                                <span>|</span>
                                <span>${escapeHtml(getFieldLabel("salesOrder", "freightCharge", "Freight"))}: ${escapeHtml(formatMoney(so.freightCharge || 0))}</span>
                                <span>|</span>
                                <span>COGS: ${escapeHtml(formatMoney(totals.totalCOGS))}</span>
                                <span>|</span>
                                <span>Margin: ${escapeHtml(formatPercent(totals.gmWithFreight))}</span>
                                <span>|</span>
                                <span>${escapeHtml(getFieldLabel("salesOrder", "sla", "SLA"))}: ${escapeHtml(so.sla || ProjectsDB.getSalesOrderSlaLabel(so.ebsShipDate) || "No EBS Date")}</span>
                            </div>
                        </div>
                    </div>

                    <div class="sales-order-right entity-actions-row" data-level="so" data-project-id="${escapeHtml(project.projectId)}" data-so-id="${escapeHtml(so.soId)}">
                        <span class="project-status-badge">${escapeHtml(so.orderStatus || "New Order Entry")}</span>
                        <span class="project-priority-badge ${getPriorityClass(so.priority || project.priority || "normal")}">
                            ${escapeHtml(so.priority || project.priority || "normal")}
                        </span>

                        <button type="button" class="entity-icon-btn" data-action="edit" title="Edit"><i class="fas fa-pen"></i></button>
                        <button type="button" class="entity-icon-btn" data-action="notes" title="Comments"><i class="fas fa-note-sticky"></i></button>
                        <button type="button" class="entity-icon-btn" data-action="add-po" title="Add Purchase Order"><i class="fas fa-plus"></i></button>
                        <button type="button" class="entity-icon-btn" data-action="attachment" title="Attachment"><i class="fas fa-paperclip"></i></button>
                        <button type="button" class="entity-icon-btn" data-action="history" title="History"><i class="fas fa-clock-rotate-left"></i></button>
                        <button type="button" class="entity-icon-btn" data-action="manual-activity" title="Manual Activity"><i class="fas fa-keyboard"></i></button>
                    </div>
                </div>

                <div class="sales-order-body" data-so-body="${escapeHtml(so.soId)}">
                    ${expanded ? renderPoTable(project.projectId, so) : ""}
                </div>
            </div>
        `;
    }).join("");
}

    function renderProjects() {
        if (!projectsList || !projectsEmptyState) return;

        const projects = getFilteredProjects();
        projectsList.innerHTML = "";

        if (!projects.length) {
            projectsEmptyState.style.display = "block";
            projectsList.style.display = "none";
            return;
        }

        projectsEmptyState.style.display = "none";
        projectsList.style.display = "flex";

        projects.forEach(project => {
            const expanded = expandedProjectIds.has(project.projectId);
            const totals = ProjectsDB.calcProjectTotals(project);

            const card = document.createElement("div");
            card.className = `project-hierarchy-card ${expanded ? "expanded" : ""}`;
            card.dataset.projectCard = String(project.projectId || "");
            card.innerHTML = `
                <div class="project-hierarchy-header" data-project-header="${escapeHtml(project.projectId)}">
                    <div class="project-hierarchy-left">
                        <button type="button" class="entity-expand-btn project-expand-btn" data-project-toggle="${escapeHtml(project.projectId)}">
                            <i class="fas fa-chevron-down"></i>
                        </button>

                        <div class="project-hierarchy-summary">
                            <div class="project-header-left">
                                ${getProjectTimerHtml(project)}
                                <span>${escapeHtml(project.projectId || "-")}</span>
                                <span>|</span>
                                <span>${escapeHtml(project.opportunityName || "Untitled Project")}</span>
                                <span>|</span>
                                <span>${escapeHtml(project.salesOrders?.[0]?.clientAccount || "-")}</span>
                            </div>

                            <div class="project-header-center">
                                <span>Sub Total: ${escapeHtml(formatMoney(totals.totalEbsSubTotal))}</span>
                                <span>|</span>
                                <span>Freight: ${escapeHtml(formatMoney(totals.totalFreightCharge))}</span>
                                <span>|</span>
                                <span>COGS: ${escapeHtml(formatMoney(totals.totalCOGS))}</span>
                                <span>|</span>
                                <span>Margin: ${escapeHtml(formatPercent(totals.averageMargin))}</span>
                                <span>|</span>
                                <span>SLA: ${escapeHtml(totals.projectSla || "No EBS Date")}</span>
                            </div>
                        </div>
                    </div>

                    <div class="project-hierarchy-right">
                        <span class="project-status-badge">${escapeHtml(project.orderStatus || "New Order Entry")}</span>
                        <span class="project-priority-badge ${getPriorityClass(project.priority)}">${escapeHtml(project.priority)}</span>

                        <div class="entity-actions-row" data-level="project" data-project-id="${escapeHtml(project.projectId)}">
                            <button type="button" class="entity-icon-btn" data-action="edit" title="Edit"><i class="fas fa-pen"></i></button>
                            <button type="button" class="entity-icon-btn" data-action="notes" title="Comments"><i class="fas fa-note-sticky"></i></button>
                            <button type="button" class="entity-icon-btn" data-action="add-so" title="Add Sales Order"><i class="fas fa-plus"></i></button>
                            <button type="button" class="entity-icon-btn" data-action="attachment" title="Attachment"><i class="fas fa-paperclip"></i></button>
                            <button type="button" class="entity-icon-btn" data-action="history" title="History"><i class="fas fa-clock-rotate-left"></i></button>
                            <button type="button" class="entity-icon-btn" data-action="manual-activity" title="Manual Activity"><i class="fas fa-keyboard"></i></button>
                        </div>
                    </div>
                </div>

                <div class="project-hierarchy-body" data-project-body="${escapeHtml(project.projectId)}">
                    ${expanded ? renderSalesOrdersHierarchy(project) : ""}
                </div>
            `;
            projectsList.appendChild(card);
        });

        attachHierarchyEvents();
        projectsList.querySelectorAll("#po-columns-open-btn").forEach(btn => {
            btn.addEventListener("click", e => {
                e.preventDefault();
                e.stopPropagation();
                openPoColumnsModal();
            });
        });
    }

    function getFilteredProjectById(projectId) {
        return getFilteredProjects().find(project => String(project.projectId || "") === String(projectId || "")) || null;
    }

    function hydrateProjectBody(projectId) {
        const card = projectsList?.querySelector(`[data-project-card="${CSS.escape(String(projectId || ""))}"]`);
        const body = card?.querySelector(`[data-project-body="${CSS.escape(String(projectId || ""))}"]`);
        if (!card || !body || body.dataset.hydrated === "true") return;
        const project = getFilteredProjectById(projectId);
        if (!project) return;
        body.innerHTML = renderSalesOrdersHierarchy(project);
        body.dataset.hydrated = "true";
        attachHierarchyEvents(body);
    }

    function hydrateSalesOrderBody(soId) {
        const card = projectsList?.querySelector(`[data-so-card="${CSS.escape(String(soId || ""))}"]`);
        const body = card?.querySelector(`[data-so-body="${CSS.escape(String(soId || ""))}"]`);
        if (!card || !body || body.dataset.hydrated === "true") return;
        const projectId = card.dataset.projectId || "";
        const project = getFilteredProjectById(projectId);
        const salesOrder = (project?.salesOrders || []).find(item => String(item.soId || "") === String(soId || ""));
        if (!project || !salesOrder) return;
        body.innerHTML = renderPoTable(project.projectId, salesOrder);
        body.dataset.hydrated = "true";
        attachHierarchyEvents(body);
    }

    function toggleProjectExpand(projectId) {
        const card = projectsList?.querySelector(`[data-project-card="${CSS.escape(String(projectId || ""))}"]`);
        const willExpand = !expandedProjectIds.has(projectId);

        if (willExpand) expandedProjectIds.add(projectId);
        else expandedProjectIds.delete(projectId);

        if (card) {
            if (willExpand) hydrateProjectBody(projectId);
            card.classList.toggle("expanded", willExpand);
            return;
        }

        renderProjects();
    }

    function toggleSalesOrderExpand(soId) {
        const card = projectsList?.querySelector(`[data-so-card="${CSS.escape(String(soId || ""))}"]`);
        const willExpand = !expandedSalesOrderIds.has(soId);

        if (willExpand) expandedSalesOrderIds.add(soId);
        else expandedSalesOrderIds.delete(soId);

        if (card) {
            if (willExpand) hydrateSalesOrderBody(soId);
            card.classList.toggle("expanded", willExpand);
            return;
        }

        renderProjects();
    }

    function attachHierarchyEvents(root = projectsList) {
        if (!root) return;
        root.querySelectorAll("[data-project-header]").forEach(el => {
            el.addEventListener("click", e => {
                if (e.target.closest(".entity-actions-row") || e.target.closest("[data-project-toggle]")) return;
                toggleProjectExpand(el.dataset.projectHeader);
            });
        });

        root.querySelectorAll("[data-project-toggle]").forEach(btn => {
            btn.addEventListener("click", e => {
                e.preventDefault();
                e.stopPropagation();
                toggleProjectExpand(btn.dataset.projectToggle);
            });
        });

        root.querySelectorAll("[data-so-header]").forEach(el => {
            el.addEventListener("click", e => {
                if (e.target.closest(".entity-actions-row") || e.target.closest("[data-so-toggle]")) return;
                toggleSalesOrderExpand(el.dataset.soHeader);
            });
        });

        root.querySelectorAll("[data-so-toggle]").forEach(btn => {
            btn.addEventListener("click", e => {
                e.preventDefault();
                e.stopPropagation();
                toggleSalesOrderExpand(btn.dataset.soToggle);
            });
        });

        root.querySelectorAll("[data-work-project-id]").forEach(btn => {
            btn.addEventListener("click", e => {
                e.preventDefault();
                e.stopPropagation();
                toggleWorkTimer(btn.dataset.workProjectId);
            });
        });

        root.querySelectorAll(".entity-actions-row").forEach(row => {
            row.querySelectorAll("[data-action]").forEach(btn => {
                btn.addEventListener("click", e => {
                    e.preventDefault();
                    e.stopPropagation();

                    const action = btn.dataset.action;
                    const level = row.dataset.level;
                    const projectId = row.dataset.projectId;
                    const soId = row.dataset.soId;
                    const poId = row.dataset.poId;

                    if (level === "project") handleProjectAction(action, projectId);
                    if (level === "so") handleSalesOrderAction(action, projectId, soId);
                    if (level === "po") handlePurchaseOrderAction(action, projectId, soId, poId);
                });
            });
        });
    }

    function handleProjectAction(action, projectId) {
        const project = ProjectsDB.getProjectById(projectId);
        if (!project) return;

        currentEditingProjectId = projectId;
        currentProject = clone(project);
        ensureProjectShape(currentProject);

        if (action === "edit") {
            openEditProjectModal(projectId);
            return;
        }

if (action === "notes") {
    openNotesModal("Project Comments", currentProject, "orderRemarks", {
        historyEntity: currentProject,
        historyField: "orderHistory",
        historyText: "Project comment added"
    });
    return;
}

if (action === "attachment") {
    openAttachmentsModal("Project Attachments", currentProject, "projectAttachment", {
        historyEntity: currentProject,
        historyField: "orderHistory",
        historyText: "Project attachment uploaded"
    });
    return;
}

        if (action === "history") {
            openHistoryModal("Project History", currentProject, "orderHistory");
            return;
        }

        if (action === "manual-activity") {
            openManualActivityModal("Project Manual Activity", currentProject, "orderHistory");
            return;
        }

        if (action === "add-so") {
            currentEditingSalesOrderId = null;
            draftSalesOrderPurchaseOrders = [];
            openNewSalesOrderModal();
        }
    }

    function handleSalesOrderAction(action, projectId, soId) {
        const project = ProjectsDB.getProjectById(projectId);
        if (!project) return;

        currentEditingProjectId = projectId;
        currentProject = clone(project);
        ensureProjectShape(currentProject);
        currentEditingSalesOrderId = soId;

        const so = getCurrentSalesOrder();
        if (!so) return;

        if (action === "edit") {
            openEditSalesOrderModal(soId);
            return;
        }

if (action === "notes") {
    openNotesModal("Sales Order Comments", so, "salesOrderRemarks", {
        historyEntity: so,
        historyField: "salesOrderHistory",
        historyText: "Sales Order comment added"
    });
    return;
}

if (action === "attachment") {
    openAttachmentsModal("Sales Order Attachments", so, "salesOrderAttachment", {
        historyEntity: so,
        historyField: "salesOrderHistory",
        historyText: "Sales Order attachment uploaded"
    });
    return;
}

        if (action === "history") {
            openHistoryModal("Sales Order History", so, "salesOrderHistory");
            return;
        }

        if (action === "manual-activity") {
            openManualActivityModal("Sales Order Manual Activity", so, "salesOrderHistory");
            return;
        }

        if (action === "add-po") {
            currentEditingPurchaseOrderId = null;
            openNewPurchaseOrderModal();
        }
    }

    function handlePurchaseOrderAction(action, projectId, soId, poId) {
        let project = ProjectsDB.getProjectById(projectId);

        if (!project && poId) {
            const allProjects = ProjectsDB.getProjects();
            project = allProjects.find(entry =>
                Array.isArray(entry.salesOrders) && entry.salesOrders.some(so =>
                    Array.isArray(so.purchaseOrders) && so.purchaseOrders.some(po => String(po.poId) === String(poId))
                )
            ) || null;

            if (project) {
                projectId = project.projectId;
            }
        }

        if (!project) return;

        currentEditingProjectId = projectId;
        currentProject = clone(project);
        ensureProjectShape(currentProject);
        currentEditingSalesOrderId = soId;
        currentEditingPurchaseOrderId = poId;

        let resolved = resolvePurchaseOrderFromProject(currentProject, soId, poId);
        if (!resolved?.purchaseOrder && poId) {
            for (const entry of currentProject.salesOrders || []) {
                const purchaseOrder = (entry.purchaseOrders || []).find(po => String(po.poId) === String(poId));
                if (purchaseOrder) {
                    resolved = { salesOrder: entry, purchaseOrder };
                    break;
                }
            }
        }

        const po = resolved?.purchaseOrder || null;
        if (!po) return;
        if (resolved?.salesOrder?.soId) {
            currentEditingSalesOrderId = resolved.salesOrder.soId;
        }

        if (action === "edit") {
            openEditPurchaseOrderModal(poId);
            return;
        }

if (action === "notes") {
    openNotesModal("Purchase Order Comments", po, "poNotes", {
        historyEntity: po,
        historyField: "purchaseOrderHistory",
        historyText: "Purchase Order comment added"
    });
    return;
}

if (action === "attachment") {
    openAttachmentsModal("Purchase Order Attachments", po, "purchaseOrderAttachment", {
        historyEntity: po,
        historyField: "purchaseOrderHistory",
        historyText: "Purchase Order attachment uploaded"
    });
    return;
}

        if (action === "history") {
            openHistoryModal("Purchase Order History", po, "purchaseOrderHistory");
            return;
        }

if (action === "tracking") {
    ProjectsDB.ensureArrayField(po, "trackingNumbersList");

    if (!po.trackingNumbersList.length && Array.isArray(po.trackingNumbers)) {
        po.trackingNumbersList = po.trackingNumbers.map(item =>
            ProjectsDB.createListItem(item, "manual")
        );
    }

    openNotesModal("Tracking Numbers", po, "trackingNumbersList", {
        historyEntity: po,
        historyField: "purchaseOrderHistory",
        historyText: "Tracking number added"
    });
    return;
}

if (action === "address") {
    ProjectsDB.ensureArrayField(po, "shippingAddressList");

    if (!po.shippingAddressList.length && po.shipToAddress) {
        po.shippingAddressList = [ProjectsDB.createListItem(po.shipToAddress, "manual")];
    }

    openNotesModal("Shipping Address", po, "shippingAddressList", {
        historyEntity: po,
        historyField: "purchaseOrderHistory",
        historyText: "Shipping address added"
    });
    return;
}

        if (action === "manual-activity") {
            openManualActivityModal("Purchase Order Manual Activity", po, "purchaseOrderHistory");
        }
    }

    newProjectBtn?.addEventListener("click", openNewProjectModal);
    closeProjectModalBtn?.addEventListener("click", closeProjectModal);
    saveProjectBtn?.addEventListener("click", saveProject);
    deleteProjectBtn?.addEventListener("click", deleteCurrentProject);

    addSalesOrderBtn?.addEventListener("click", openNewSalesOrderModal);
   projectNotesBtn?.addEventListener("click", () =>
    openNotesModal("Project Comments", currentProject, "orderRemarks", {
        historyEntity: currentProject,
        historyField: "orderHistory",
        historyText: "Project comment added"
    })
);
    projectAttachmentBtn?.addEventListener("click", () =>
    openAttachmentsModal("Project Attachments", currentProject, "projectAttachment", {
        historyEntity: currentProject,
        historyField: "orderHistory",
        historyText: "Project attachment uploaded"
    })
);
    projectHistoryBtn?.addEventListener("click", () => openHistoryModal("Project History", currentProject, "orderHistory"));
    projectManualActivityBtn?.addEventListener("click", () => openManualActivityModal("Project Manual Activity", currentProject, "orderHistory"));

    closeSalesOrderModalBtn?.addEventListener("click", closeSalesOrderModal);
    saveSalesOrderBtn?.addEventListener("click", saveSalesOrder);
    deleteSalesOrderBtn?.addEventListener("click", deleteCurrentSalesOrder);

salesOrderNotesBtn?.addEventListener("click", () => {
    const so = getCurrentSalesOrder();
    if (so) {
        openNotesModal("Sales Order Comments", so, "salesOrderRemarks", {
            historyEntity: so,
            historyField: "salesOrderHistory",
            historyText: "Sales Order comment added"
        });
    }
});

salesOrderAttachmentBtn?.addEventListener("click", () => {
    const so = getCurrentSalesOrder();
    if (so) {
        openAttachmentsModal("Sales Order Attachments", so, "salesOrderAttachment", {
            historyEntity: so,
            historyField: "salesOrderHistory",
            historyText: "Sales Order attachment uploaded"
        });
    }
});

salesOrderHistoryBtn?.addEventListener("click", () => {
    const so = getCurrentSalesOrder();
    if (so) openHistoryModal("Sales Order History", so, "salesOrderHistory");
});

salesOrderManualActivityBtn?.addEventListener("click", () => {
    const so = getCurrentSalesOrder();
    if (so) openManualActivityModal("Sales Order Manual Activity", so, "salesOrderHistory");
});

addPurchaseOrderBtn?.addEventListener("click", openNewPurchaseOrderModal);

closePurchaseOrderModalBtn?.addEventListener("click", closePurchaseOrderModal);
savePurchaseOrderBtn?.addEventListener("click", savePurchaseOrder);
deletePurchaseOrderBtn?.addEventListener("click", deleteCurrentPurchaseOrder);

poNotesBtn?.addEventListener("click", () => {
    const po = getCurrentPurchaseOrder();
    if (po) {
        openNotesModal("Purchase Order Comments", po, "poNotes", {
            historyEntity: po,
            historyField: "purchaseOrderHistory",
            historyText: "Purchase Order comment added"
        });
    }
});

poAttachmentBtn?.addEventListener("click", () => {
    const po = getCurrentPurchaseOrder();
    if (po) {
        openAttachmentsModal("Purchase Order Attachments", po, "purchaseOrderAttachment", {
            historyEntity: po,
            historyField: "purchaseOrderHistory",
            historyText: "Purchase Order attachment uploaded"
        });
    }
});

poHistoryBtn?.addEventListener("click", () => {
    const po = getCurrentPurchaseOrder();
    if (po) openHistoryModal("Purchase Order History", po, "purchaseOrderHistory");
});

poTrackingBtn?.addEventListener("click", () => {
    const po = getCurrentPurchaseOrder();
    if (!po) return;

    ProjectsDB.ensureArrayField(po, "trackingNumbersList");
    if (!po.trackingNumbersList.length && Array.isArray(po.trackingNumbers)) {
        po.trackingNumbersList = po.trackingNumbers.map(item =>
            ProjectsDB.createListItem(item, "manual")
        );
    }

    openNotesModal("Tracking Numbers", po, "trackingNumbersList", {
        historyEntity: po,
        historyField: "purchaseOrderHistory",
        historyText: "Tracking number added"
    });
});

poAddressBtn?.addEventListener("click", () => {
    const po = getCurrentPurchaseOrder();
    if (!po) return;

    ProjectsDB.ensureArrayField(po, "shippingAddressList");
    if (!po.shippingAddressList.length && po.shipToAddress) {
        po.shippingAddressList = [ProjectsDB.createListItem(po.shipToAddress, "manual")];
    }

    openNotesModal("Shipping Address", po, "shippingAddressList", {
        historyEntity: po,
        historyField: "purchaseOrderHistory",
        historyText: "Shipping address added"
    });
});

poManualActivityBtn?.addEventListener("click", () => {
    const po = getCurrentPurchaseOrder();
    if (po) openManualActivityModal("Purchase Order Manual Activity", po, "purchaseOrderHistory");
});
    closeNotesListModalBtn?.addEventListener("click", closeNotesModal);
    saveNoteItemBtn?.addEventListener("click", saveNoteItem);

    closeAttachmentsModalBtn?.addEventListener("click", closeAttachmentsModal);
    uploadAttachmentBtn?.addEventListener("click", uploadAttachment);

    closeHistoryListModalBtn?.addEventListener("click", closeHistoryModal);

    closeManualActivityEntryModalBtn?.addEventListener("click", closeManualActivityModal);
    saveManualActivityEntryBtn?.addEventListener("click", saveManualActivityEntry);

    closePoColumnsModalBtn?.addEventListener("click", closePoColumnsModal);
    savePoColumnsBtn?.addEventListener("click", savePoColumns);
openPoColumnsModalBtn?.addEventListener("click", openPoColumnsModal);

    projectsList?.addEventListener("click", e => {
        const btn = e.target.closest("#po-columns-open-btn");
        if (!btn) return;
        e.preventDefault();
        e.stopPropagation();
        openPoColumnsModal();
    });

    projectsSearchInput?.addEventListener("input", () => syncGlobalProjectSearch(projectsSearchInput));
    globalSearchInput?.addEventListener("input", () => syncGlobalProjectSearch(globalSearchInput));
    globalSearchInput?.addEventListener("focus", () => openProjectsView());
    topPrintMenuBtn?.addEventListener("click", event => {
        event.stopPropagation();
        toggleTopPrintDropdown();
    });
    topPrintSalesOrderBtn?.addEventListener("click", openSalesOrderPrintModal);
    topPrintProjectBtn?.addEventListener("click", openProjectPrintModal);
    closeSalesOrderPrintModalBtn?.addEventListener("click", closeSalesOrderPrintModal);
    closeProjectPrintModalBtn?.addEventListener("click", closeProjectPrintModal);
    salesOrderPrintSearchInput?.addEventListener("input", renderSalesOrderPrintList);
    projectPrintSearchInput?.addEventListener("input", renderProjectPrintList);
    printSelectedSalesOrderBtn?.addEventListener("click", printSelectedSalesOrder);
    printSelectedProjectBtn?.addEventListener("click", printSelectedProject);
projectFilterShowAll?.addEventListener("change", renderProjects);
    projectFilterInvoiced?.addEventListener("change", renderProjects);
    projectFilterPrebill?.addEventListener("change", renderProjects);
projectFilterOpportunity?.addEventListener("change", renderProjects);
projectFilterClientName?.addEventListener("change", renderProjects);
projectFilterClientAccount?.addEventListener("change", renderProjects);
projectFilterSalesPerson?.addEventListener("change", renderProjects);
projectFilterPsa?.addEventListener("change", renderProjects);

    soEbsShipDateInput?.addEventListener("input", () => {
        soSlaDisplay.value = ProjectsDB.getSalesOrderSlaLabel(soEbsShipDateInput.value);
    });

    [soEbsSubTotalInput, soFreightChargeInput, soOtherRevenueInput].forEach(input => {
        input?.addEventListener("input", fillSalesOrderSummaryFields);
    });

    document.addEventListener("click", event => {
        if (!topPrintDropdown || !topPrintMenuBtn) return;
        if (topPrintDropdown.contains(event.target) || topPrintMenuBtn.contains(event.target)) return;
        closeTopPrintDropdown();
    });

    [projectModal, salesOrderModal, purchaseOrderModal, notesListModal, attachmentsModal, historyListModal, manualActivityEntryModal, poColumnsModal, salesOrderPrintModal, projectPrintModal].forEach(modal => {
        modal?.addEventListener("click", e => {
            if (e.target === projectModal) closeProjectModal();
            if (e.target === salesOrderModal) closeSalesOrderModal();
            if (e.target === purchaseOrderModal) closePurchaseOrderModal();
            if (e.target === notesListModal) closeNotesModal();
            if (e.target === attachmentsModal) closeAttachmentsModal();
            if (e.target === historyListModal) closeHistoryModal();
            if (e.target === manualActivityEntryModal) closeManualActivityModal();
            if (e.target === poColumnsModal) closePoColumnsModal();
            if (e.target === salesOrderPrintModal) closeSalesOrderPrintModal();
            if (e.target === projectPrintModal) closeProjectPrintModal();
        });
    });

    window.renderProjects = renderProjects;
    window.openProjectModalById = openEditProjectModal;
    window.openEditProjectModal = openEditProjectModal;
    window.openNewProjectModalFromCalendar = function(defaultDate = "") {
        openNewProjectModal();
        if (defaultDate && projectOrderDateInput) {
            projectOrderDateInput.value = defaultDate;
        }
    };

window.openProjectSalesOrderFromCalendar = function(projectId, soId) {
    if (!projectId || !soId) return;

    openEditProjectModal(projectId);

    setTimeout(() => {
        openEditSalesOrderModal(soId);

        // Calendar direct-open behavior:
        // after SO is opened, hide the Project modal
        if (projectModal) {
            projectModal.classList.add("hidden");
        }
    }, 0);
};

window.openProjectPurchaseOrderFromCalendar = function(projectId, soId, poId) {
    if (!projectId || !soId || !poId) return;

    openEditProjectModal(projectId);

    setTimeout(() => {
        openEditSalesOrderModal(soId);

        setTimeout(() => {
            openEditPurchaseOrderModal(poId);

            // Calendar direct-open behavior:
            // after PO is opened, hide SO and Project modals
            if (salesOrderModal) {
                salesOrderModal.classList.add("hidden");
            }

            if (projectModal) {
                projectModal.classList.add("hidden");
            }
        }, 0);
    }, 0);
};

    injectWorkToggleRow();
    getWorkToggleInput()?.addEventListener("change", () => {
        syncWorkModeFromUi();
        renderProjects();
    });
    syncWorkModeFromUi();
    startWorkTimerTicker();
    resetProjectModal();
    populateProjectFilterDropdowns();
    document.addEventListener("pm:settings-changed", () => {
        renderProjects();
    });
    document.addEventListener("pm:projects-changed", () => {
        populateProjectFilterDropdowns();
        renderProjects();
    });

    renderProjects();
});


function getAllLinkableEntities() {
    const projects = ProjectsDB.getProjects();
    const items = [];

    projects.forEach(project => {
        items.push({
            level: "project",
            projectId: project.projectId,
            soId: "",
            poId: "",
            value: `project||${project.projectId}`,
            label: `${project.projectId} | ${project.opportunityName || "-"}`
        });

        (project.salesOrders || []).forEach(so => {
            items.push({
                level: "so",
                projectId: project.projectId,
                soId: so.soId,
                poId: "",
                value: `so||${project.projectId}||${so.soId}`,
                label: `${so.soNumber || so.soId} | ${so.clientName || "-"}`
            });

            (so.purchaseOrders || []).forEach(po => {
                items.push({
                    level: "po",
                    projectId: project.projectId,
                    soId: so.soId,
                    poId: po.poId,
                    value: `po||${project.projectId}||${so.soId}||${po.poId}`,
                    label: `${po.vendorPO || po.poId} | ${po.vendorName || "-"}`
                });
            });
        });
    });

    return items;
}

function populateLinkedEntitySelect(levelSelect, entitySelect) {
    const level = levelSelect.value;
    const allItems = getAllLinkableEntities();

    const filtered = !level
        ? []
        : allItems.filter(item => item.level === level);

    entitySelect.innerHTML = `<option value="">Select item</option>` +
        filtered.map(item => `<option value="${item.value}">${item.label}</option>`).join("");
}

document.addEventListener("pm:custom-fields-render", () => {
    if (!projectModal?.classList.contains("hidden")) window.PMSettings?.renderCustomFields?.("project", projectCustomFieldsContainer, currentProject?.customDetails || []);
    if (!salesOrderModal?.classList.contains("hidden")) window.PMSettings?.renderCustomFields?.("salesOrder", salesOrderCustomFieldsContainer, getCurrentSalesOrder?.()?.customDetails || []);
    if (!purchaseOrderModal?.classList.contains("hidden")) window.PMSettings?.renderCustomFields?.("purchaseOrder", purchaseOrderCustomFieldsContainer, getCurrentPurchaseOrder?.()?.customDetails || []);
});
