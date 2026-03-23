/**
 * File: apps/dataTransfer/dataTransfer.js
 * Purpose: Handles Import, Export, and Download Template for the Project Manager app.
 *
 * Features:
 * - Download workbook template with all supported sheets.
 * - Export all data to Excel.
 * - Export selected Project / Sales Order / Purchase Order items to Excel.
 * - Export all data + real attachments to a ZIP package.
 * - Import Excel workbook data.
 * - Import ZIP project package and restore attachment files.
 * - Detect duplicate Projects / Sales Orders / Purchase Orders and ask whether to update, overwrite, or cancel.
 */

(function () {
    const REMINDERS_KEY = "pm_home_reminders_v2";
    const LINKS_KEY = "pm_home_links_v2";
    const GUIDELINES_KEY = "pm_home_guidelines_v1";
    const NOTES_KEY = (typeof NotesDB !== "undefined" && NotesDB.storageKey) || "pm_notes";
    const TASKS_KEY = (typeof TasksDB !== "undefined" && TasksDB.storageKey) || "pm_tasks";
    const PROJECTS_KEY = (typeof ProjectsDB !== "undefined" && ProjectsDB.storageKey) || "pm_projects_v5";

    const libsReady = () => typeof XLSX !== "undefined" && typeof JSZip !== "undefined";

    function getProjects() {
        return typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getProjects === "function"
            ? ProjectsDB.getProjects()
            : safeParse(localStorage.getItem(PROJECTS_KEY), []);
    }

    function saveProjects(projects) {
        if (typeof ProjectsDB !== "undefined" && typeof ProjectsDB.saveProjects === "function") {
            ProjectsDB.saveProjects(projects);
            return;
        }
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
        document.dispatchEvent(new CustomEvent("pm:projects-changed"));
    }

    function getTasks() {
        return typeof TasksDB !== "undefined" && typeof TasksDB.getTasks === "function"
            ? TasksDB.getTasks()
            : safeParse(localStorage.getItem(TASKS_KEY), []);
    }

    function saveTasks(tasks) {
        if (typeof TasksDB !== "undefined" && typeof TasksDB.saveTasks === "function") {
            TasksDB.saveTasks(tasks);
            return;
        }
        localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
        document.dispatchEvent(new CustomEvent("pm:tasks-changed"));
    }

    function getNotes() {
        return typeof NotesDB !== "undefined" && typeof NotesDB.getNotes === "function"
            ? NotesDB.getNotes()
            : safeParse(localStorage.getItem(NOTES_KEY), []);
    }

    function saveNotes(notes) {
        if (typeof NotesDB !== "undefined" && typeof NotesDB.saveNotes === "function") {
            NotesDB.saveNotes(notes);
            return;
        }
        localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    }

    function getReminders() { return safeParse(localStorage.getItem(REMINDERS_KEY), []); }
    function saveReminders(rows) { localStorage.setItem(REMINDERS_KEY, JSON.stringify(rows)); }
    function getLinks() { return safeParse(localStorage.getItem(LINKS_KEY), []); }
    function saveLinks(rows) { localStorage.setItem(LINKS_KEY, JSON.stringify(rows)); }
    function getGuidelines() { return safeParse(localStorage.getItem(GUIDELINES_KEY), []); }
    function saveGuidelines(rows) { localStorage.setItem(GUIDELINES_KEY, JSON.stringify(rows)); }

    function safeParse(value, fallback) {
        try {
            const parsed = JSON.parse(value);
            return parsed ?? fallback;
        } catch {
            return fallback;
        }
    }

    function deepClone(value) {
        return JSON.parse(JSON.stringify(value));
    }

    function makeId(prefix) {
        return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }

    function normalizeText(value) {
        return String(value || "").trim().toLowerCase();
    }

    function normalizeFileName(name) {
        return String(name || "file")
            .replace(/[\\/:*?"<>|]/g, "_")
            .replace(/\s+/g, " ")
            .trim() || "file";
    }

    function fileNameTimestamp() {
        const d = new Date();
        const pad = n => String(n).padStart(2, "0");
        return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
    }

    function saveBlob(blob, fileName) {
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function arrayBufferToDataUrl(buffer, mimeType) {
        const bytes = new Uint8Array(buffer);
        let binary = "";
        const chunkSize = 0x8000;
        for (let i = 0; i < bytes.length; i += chunkSize) {
            const chunk = bytes.subarray(i, i + chunkSize);
            binary += String.fromCharCode(...chunk);
        }
        return `data:${mimeType || "application/octet-stream"};base64,${btoa(binary)}`;
    }

    function dataUrlToBase64Parts(dataUrl) {
        if (!dataUrl || !String(dataUrl).startsWith("data:")) return null;
        const match = String(dataUrl).match(/^data:(.*?);base64,(.*)$/);
        if (!match) return null;
        return { mimeType: match[1] || "application/octet-stream", base64: match[2] || "" };
    }

    function projectRowsFromHierarchy(projects) {
        const rows = [];
        (projects || []).forEach(project => {
            const salesOrders = Array.isArray(project.salesOrders) && project.salesOrders.length ? project.salesOrders : [null];
            salesOrders.forEach(so => {
                const purchaseOrders = so && Array.isArray(so.purchaseOrders) && so.purchaseOrders.length ? so.purchaseOrders : [null];
                purchaseOrders.forEach(po => {
                    rows.push({
                        "Project ID": project.projectId || "",
                        "Opportunity Name": project.opportunityName || "",
                        "Project Priority": project.priority || "",
                        "Project Order Type": project.orderType || "",
                        "Project Order Date": project.orderDate || "",
                        "Project Order Status": project.orderStatus || "",
                        "Project Invoiced": project.isInvoiced ? "Yes" : "No",
                        "Project Remarks JSON": JSON.stringify(project.orderRemarks || []),
                        "Project History JSON": JSON.stringify(project.orderHistory || []),
                        "Project Attachment Count": Array.isArray(project.projectAttachment) ? project.projectAttachment.length : 0,
                        "SO ID": so?.soId || "",
                        "SO Number": so?.soNumber || "",
                        "SO Pre-Bill": so?.prebill || "",
                        "SO Status": so?.orderStatus || "",
                        "SO Priority": so?.priority || "",
                        "SO Sales Person": so?.salesPerson || "",
                        "SO PSA Name": so?.psaName || "",
                        "SO EBS Ship Date": so?.ebsShipDate || "",
                        "SO In Hands Date": so?.inHandsDate || "",
                        "SO SLA": so?.sla || "",
                        "SO Desired Freight Margin": so?.desiredFreightMargin ?? "",
                        "SO Invoice Date": so?.invoiceDate || "",
                        "SO Invoice Number": so?.invoiceNumber || "",
                        "SO Client Name": so?.clientName || "",
                        "SO Client Account": so?.clientAccount || "",
                        "SO Client Email": so?.clientEmail || "",
                        "SO Client PO": so?.clientPO || "",
                        "SO MPPO": so?.mppo || "",
                        "SO EBS Subtotal": so?.ebsSubTotal ?? "",
                        "SO Freight Charge": so?.freightCharge ?? "",
                        "SO Other Revenue": so?.otherRevenue ?? "",
                        "SO Remarks JSON": JSON.stringify(so?.salesOrderRemarks || []),
                        "SO History JSON": JSON.stringify(so?.salesOrderHistory || []),
                        "SO Attachment Count": Array.isArray(so?.salesOrderAttachment) ? so.salesOrderAttachment.length : 0,
                        "PO ID": po?.poId || "",
                        "PO Vendor PO": po?.vendorPO || "",
                        "PO Vendor Name": po?.vendorName || "",
                        "PO Item Descriptions": po?.itemDescriptions || "",
                        "PO Type": po?.poType || "",
                        "PO Storage": po?.storage || "",
                        "PO Ship Date": po?.shipDate || "",
                        "PO In Hands Date": po?.inHandsDate || "",
                        "PO Status": po?.poStatus || "",
                        "PO Shipment Status": po?.shipmentStatus || "",
                        "PO Shipment Notification": po?.shipmentNotification || "",
                        "PO Shipping Method": po?.shippingMethod || "",
                        "PO Ship To Address": po?.shipToAddress || "",
                        "PO Vendor PO Cost": po?.vendorPOCost ?? "",
                        "PO Freight Estimate": po?.freightEstimate ?? "",
                        "PO Freight Marked Up": po?.freightMarkedUp ?? "",
                        "PO Royalty": po?.royalty ?? "",
                        "PO Rebate": po?.rebate ?? "",
                        "PO Art Charge": po?.artCharge ?? "",
                        "PO VAS Charge": po?.vasCharge ?? "",
                        "PO Other Charge": po?.otherCharge ?? "",
                        "PO Notes JSON": JSON.stringify(po?.poNotes || []),
                        "PO Tracking Numbers JSON": JSON.stringify(po?.trackingNumbers || []),
                        "PO Tracking Numbers List JSON": JSON.stringify(po?.trackingNumbersList || []),
                        "PO Shipping Address List JSON": JSON.stringify(po?.shippingAddressList || []),
                        "PO History JSON": JSON.stringify(po?.purchaseOrderHistory || []),
                        "PO Attachment Count": Array.isArray(po?.purchaseOrderAttachment) ? po.purchaseOrderAttachment.length : 0
                    });
                });
            });
        });
        return rows;
    }

    function attachmentIndexRows(projects, guidelines) {
        const rows = [];
        const addRow = (scope, projectId, soNumber, poId, guidelineId, attachmentField, item, zipPath) => {
            rows.push({
                Scope: scope,
                "Project ID": projectId || "",
                "SO Number": soNumber || "",
                "PO ID": poId || "",
                "Guideline ID": guidelineId || "",
                "Attachment Field": attachmentField || "",
                "Attachment ID": item.id || "",
                "File Name": item.name || "attachment",
                "File Type": item.fileType || item.type || "application/octet-stream",
                "File Size": item.fileSize ?? "",
                "Zip Path": zipPath || "",
                "Created At": item.createdAt || ""
            });
        };

        (projects || []).forEach(project => {
            (project.projectAttachment || []).forEach((item, index) => {
                addRow("Project", project.projectId, "", "", "", "projectAttachment", item, `attachments/projects/${sanitizePath(project.projectId || "project")}/${index + 1}-${normalizeFileName(item.name)}`);
            });
            (project.salesOrders || []).forEach(so => {
                (so.salesOrderAttachment || []).forEach((item, index) => {
                    addRow("Sales Order", project.projectId, so.soNumber || so.soId, "", "", "salesOrderAttachment", item, `attachments/sales-orders/${sanitizePath(project.projectId || "project")}/${sanitizePath(so.soNumber || so.soId || "so")}/${index + 1}-${normalizeFileName(item.name)}`);
                });
                (so.purchaseOrders || []).forEach(po => {
                    (po.purchaseOrderAttachment || []).forEach((item, index) => {
                        addRow("Purchase Order", project.projectId, so.soNumber || so.soId, po.poId || po.vendorPO, "", "purchaseOrderAttachment", item, `attachments/purchase-orders/${sanitizePath(project.projectId || "project")}/${sanitizePath(so.soNumber || so.soId || "so")}/${sanitizePath(po.poId || po.vendorPO || "po")}/${index + 1}-${normalizeFileName(item.name)}`);
                    });
                });
            });
        });

        (guidelines || []).forEach(guideline => {
            (guideline.attachments || []).forEach((item, index) => {
                addRow("Guideline", "", "", "", guideline.id, "attachments", item, `attachments/guidelines/${sanitizePath(guideline.id || "guideline")}/${index + 1}-${normalizeFileName(item.name)}`);
            });
        });

        return rows;
    }

    function sanitizePath(value) {
        return String(value || "item").replace(/[\\/:*?"<>|]/g, "_").replace(/\s+/g, "_");
    }

    function sheetRowsForExport(data) {
        return {
            Projects: projectRowsFromHierarchy(data.projects || []),
            Tasks: (data.tasks || []).map(task => ({
                "Task ID": task.taskId || "",
                "Task Name": task.taskName || "",
                "Due Date": task.dueDate || "",
                Priority: task.priority || "",
                "Linked Project": task.linkedProject || "",
                Notes: task.notes || "",
                "Is Done": task.isDone ? "Yes" : "No",
                "Created At": task.createdAt || "",
                "Updated At": task.updatedAt || ""
            })),
            Notes: (data.notes || []).map(note => ({
                "Note ID": note.noteId || "",
                Body: note.body || "",
                Color: note.color || "yellow",
                "Created At": note.createdAt || "",
                "Updated At": note.updatedAt || ""
            })),
            Reminders: (data.reminders || []).map(item => ({
                ID: item.id || "",
                Name: item.name || "",
                "Date Time": item.dateTime || "",
                Description: item.description || "",
                "Created At": item.createdAt || "",
                "Updated At": item.updatedAt || ""
            })),
            Guidelines: (data.guidelines || []).map(item => ({
                ID: item.id || "",
                Name: item.name || "",
                Description: item.description || "",
                "Links JSON": JSON.stringify(item.links || []),
                "Attachment Count": Array.isArray(item.attachments) ? item.attachments.length : 0,
                "Created At": item.createdAt || "",
                "Updated At": item.updatedAt || ""
            })),
            "Important Links": (data.links || []).map(item => ({
                ID: item.id || "",
                Name: item.name || "",
                URL: item.url || "",
                "Created At": item.createdAt || "",
                "Updated At": item.updatedAt || ""
            }))
        };
    }

    function createWorkbook(data, includeAttachmentSheet = false) {
        const wb = XLSX.utils.book_new();
        const settings = data?.settings || (typeof PMSettings !== "undefined" && typeof PMSettings.getSettings === "function" ? deepClone(PMSettings.getSettings()) : null);
        const normalizedData = { ...data, settings };
        const sheets = sheetRowsForExport(normalizedData);
        Object.entries(sheets).forEach(([name, rows]) => {
            const ws = XLSX.utils.json_to_sheet(rows.length ? rows : [{}]);
            XLSX.utils.book_append_sheet(wb, ws, name.slice(0, 31));
        });

        if (includeAttachmentSheet) {
            const attachmentRows = attachmentIndexRows(data.projects || [], data.guidelines || []);
            const ws = XLSX.utils.json_to_sheet(attachmentRows.length ? attachmentRows : [{}]);
            XLSX.utils.book_append_sheet(wb, ws, "Attachment Index");
        }

        return wb;
    }

    function workbookBlob(wb) {
        const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        return new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    }

    async function downloadTemplate() {
        if (!libsReady()) return alert("Template tools are still loading. Please try again.");
        const wb = createWorkbook({
            projects: [],
            tasks: [],
            notes: [],
            reminders: [],
            guidelines: [],
            links: [],
            settings: typeof PMSettings !== "undefined" && typeof PMSettings.getSettings === "function" ? deepClone(PMSettings.getSettings()) : null
        }, true);
        saveBlob(workbookBlob(wb), "ProjectManager_Template.xlsx");
    }

    function collectAllData() {
        return {
            projects: deepClone(getProjects()),
            tasks: deepClone(getTasks()),
            notes: deepClone(getNotes()),
            reminders: deepClone(getReminders()),
            guidelines: deepClone(getGuidelines()),
            links: deepClone(getLinks()),
            settings: typeof PMSettings !== "undefined" && typeof PMSettings.getSettings === "function" ? deepClone(PMSettings.getSettings()) : null
        };
    }

    function filterProjectsForSelection(projects, mode, ids) {
        const idSet = new Set(ids.map(normalizeText));
        if (mode === "project") {
            return projects.filter(project => idSet.has(normalizeText(project.projectId)));
        }
        if (mode === "salesOrder") {
            return projects
                .map(project => {
                    const salesOrders = (project.salesOrders || []).filter(so => idSet.has(normalizeText(so.soNumber || so.soId)));
                    return salesOrders.length ? { ...deepClone(project), salesOrders: deepClone(salesOrders) } : null;
                })
                .filter(Boolean);
        }
        if (mode === "purchaseOrder") {
            return projects
                .map(project => {
                    const salesOrders = (project.salesOrders || []).map(so => {
                        const purchaseOrders = (so.purchaseOrders || []).filter(po => idSet.has(normalizeText(po.poId || po.vendorPO)));
                        return purchaseOrders.length ? { ...deepClone(so), purchaseOrders: deepClone(purchaseOrders) } : null;
                    }).filter(Boolean);
                    return salesOrders.length ? { ...deepClone(project), salesOrders } : null;
                })
                .filter(Boolean);
        }
        return [];
    }

    async function exportAllExcel() {
        if (!libsReady()) return alert("Export tools are still loading. Please try again.");
        const wb = createWorkbook(collectAllData(), false);
        saveBlob(workbookBlob(wb), `PM-${fileNameTimestamp()}-Excel.xlsx`);
    }

    async function exportSelectedItems() {
        const projects = getProjects();
        if (!projects.length) {
            alert("No project data to export.");
            return;
        }
        const selection = await showItemSelectionModal(projects);
        if (!selection) return;

        const scopedProjects = filterProjectsForSelection(projects, selection.mode, selection.selectedIds);
        if (!scopedProjects.length) {
            alert("No matching items selected.");
            return;
        }

        const wb = createWorkbook({
            projects: scopedProjects,
            tasks: [],
            notes: [],
            reminders: [],
            guidelines: [],
            links: [],
            settings: typeof PMSettings !== "undefined" && typeof PMSettings.getSettings === "function" ? deepClone(PMSettings.getSettings()) : null
        }, false);
        saveBlob(workbookBlob(wb), `PM-${fileNameTimestamp()}-Item.xlsx`);
    }

    async function exportProjectZip() {
        if (!libsReady()) return alert("Export tools are still loading. Please try again.");
        const data = collectAllData();
        const zip = new JSZip();
        const workbookName = `PM-${fileNameTimestamp()}-1.xlsx`;
        zip.file(workbookName, workbookBlob(createWorkbook(data, true)));

        const attachmentsRoot = zip.folder("attachments");
        if (attachmentsRoot) {
            attachmentsRoot.file(".keep", "");
        }

        const addAttachmentFile = (zipPath, attachment) => {
            const safePath = String(zipPath || "").trim();
            if (!safePath || !attachment) return false;
            const parts = dataUrlToBase64Parts(attachment.dataUrl);
            if (!parts?.base64) return false;
            zip.file(safePath, parts.base64, { base64: true });
            return true;
        };

        let exportedAttachmentCount = 0;

        (data.projects || []).forEach(project => {
            (project.projectAttachment || []).forEach((item, index) => {
                if (addAttachmentFile(`attachments/projects/${sanitizePath(project.projectId || "project")}/${index + 1}-${normalizeFileName(item.name)}`, item)) {
                    exportedAttachmentCount += 1;
                }
            });

            (project.salesOrders || []).forEach(so => {
                (so.salesOrderAttachment || []).forEach((item, index) => {
                    if (addAttachmentFile(`attachments/sales-orders/${sanitizePath(project.projectId || "project")}/${sanitizePath(so.soNumber || so.soId || "so")}/${index + 1}-${normalizeFileName(item.name)}`, item)) {
                        exportedAttachmentCount += 1;
                    }
                });

                (so.purchaseOrders || []).forEach(po => {
                    (po.purchaseOrderAttachment || []).forEach((item, index) => {
                        if (addAttachmentFile(`attachments/purchase-orders/${sanitizePath(project.projectId || "project")}/${sanitizePath(so.soNumber || so.soId || "so")}/${sanitizePath(po.poId || po.vendorPO || "po")}/${index + 1}-${normalizeFileName(item.name)}`, item)) {
                            exportedAttachmentCount += 1;
                        }
                    });
                });
            });
        });

        (data.guidelines || []).forEach(guideline => {
            (guideline.attachments || []).forEach((item, index) => {
                if (addAttachmentFile(`attachments/guidelines/${sanitizePath(guideline.id || "guideline")}/${index + 1}-${normalizeFileName(item.name)}`, item)) {
                    exportedAttachmentCount += 1;
                }
            });
        });

        zip.file("attachments/manifest.json", JSON.stringify({
            exportedAt: new Date().toISOString(),
            attachmentCount: exportedAttachmentCount
        }, null, 2));

        const blob = await zip.generateAsync({ type: "blob" });
        saveBlob(blob, `PM-${fileNameTimestamp()}-1.zip`);
    }

    function parseSheetJson(wb, sheetName) {
        if (!wb.Sheets[sheetName]) return [];
        return XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: "" });
    }

    function parseJsonArray(value) {
        if (!value) return [];
        if (Array.isArray(value)) return value;
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function toNumber(value) {
        const n = Number(value);
        return Number.isFinite(n) ? n : 0;
    }

    function rebuildProjectsFromRows(rows) {
        const projectMap = new Map();
        rows.forEach(row => {
            const projectId = String(row["Project ID"] || "").trim();
            if (!projectId) return;
            let project = projectMap.get(projectId);
            if (!project) {
                project = {
                    projectId,
                    opportunityName: row["Opportunity Name"] || "",
                    priority: row["Project Priority"] || "normal",
                    orderType: row["Project Order Type"] || "full",
                    orderDate: row["Project Order Date"] || "",
                    orderStatus: row["Project Order Status"] || "New Order Entry",
                    isInvoiced: String(row["Project Invoiced"] || "").toLowerCase() === "yes",
                    orderRemarks: parseJsonArray(row["Project Remarks JSON"]),
                    orderHistory: parseJsonArray(row["Project History JSON"]),
                    projectAttachment: [],
                    salesOrders: [],
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                projectMap.set(projectId, project);
            }

            const soKey = String(row["SO Number"] || row["SO ID"] || "").trim();
            let salesOrder = null;
            if (soKey) {
                salesOrder = project.salesOrders.find(item => normalizeText(item.soNumber || item.soId) === normalizeText(soKey));
                if (!salesOrder) {
                    salesOrder = {
                        soId: row["SO ID"] || makeId("SO"),
                        soNumber: row["SO Number"] || "",
                        prebill: row["SO Pre-Bill"] || "no",
                        orderStatus: row["SO Status"] || "New Order Entry",
                        priority: row["SO Priority"] || "normal",
                        salesPerson: row["SO Sales Person"] || "",
                        psaName: row["SO PSA Name"] || "",
                        ebsShipDate: row["SO EBS Ship Date"] || "",
                        inHandsDate: row["SO In Hands Date"] || "",
                        sla: row["SO SLA"] || (typeof ProjectsDB !== "undefined" && ProjectsDB.getSalesOrderSlaLabel ? ProjectsDB.getSalesOrderSlaLabel(row["SO EBS Ship Date"] || "") : ""),
                        salesOrderAttachment: [],
                        salesOrderHistory: parseJsonArray(row["SO History JSON"]),
                        salesOrderRemarks: parseJsonArray(row["SO Remarks JSON"]),
                        desiredFreightMargin: toNumber(row["SO Desired Freight Margin"]),
                        invoiceDate: row["SO Invoice Date"] || "",
                        invoiceNumber: row["SO Invoice Number"] || "",
                        clientName: row["SO Client Name"] || "",
                        clientAccount: row["SO Client Account"] || "",
                        clientEmail: row["SO Client Email"] || "",
                        clientPO: row["SO Client PO"] || "",
                        mppo: row["SO MPPO"] || "",
                        ebsSubTotal: toNumber(row["SO EBS Subtotal"]),
                        freightCharge: toNumber(row["SO Freight Charge"]),
                        otherRevenue: toNumber(row["SO Other Revenue"]),
                        purchaseOrders: [],
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    project.salesOrders.push(salesOrder);
                }
            }

            const poKey = String(row["PO ID"] || row["PO Vendor PO"] || "").trim();
            if (salesOrder && poKey) {
                let purchaseOrder = salesOrder.purchaseOrders.find(item => normalizeText(item.poId || item.vendorPO) === normalizeText(poKey));
                if (!purchaseOrder) {
                    purchaseOrder = {
                        poId: row["PO ID"] || makeId("PO"),
                        vendorPO: row["PO Vendor PO"] || "",
                        vendorName: row["PO Vendor Name"] || "",
                        itemDescriptions: row["PO Item Descriptions"] || "",
                        poType: row["PO Type"] || "Blanks",
                        storage: row["PO Storage"] || "no",
                        shipDate: row["PO Ship Date"] || "",
                        inHandsDate: row["PO In Hands Date"] || "",
                        poStatus: row["PO Status"] || "Pending Confirmation",
                        shipmentStatus: row["PO Shipment Status"] || "",
                        shipmentNotification: row["PO Shipment Notification"] || "",
                        shippingMethod: row["PO Shipping Method"] || "",
                        shipToAddress: row["PO Ship To Address"] || "",
                        poNotes: parseJsonArray(row["PO Notes JSON"]),
                        trackingNumbers: parseJsonArray(row["PO Tracking Numbers JSON"]),
                        trackingNumbersList: parseJsonArray(row["PO Tracking Numbers List JSON"]),
                        shippingAddressList: parseJsonArray(row["PO Shipping Address List JSON"]),
                        vendorPOCost: toNumber(row["PO Vendor PO Cost"]),
                        freightEstimate: toNumber(row["PO Freight Estimate"]),
                        freightMarkedUp: toNumber(row["PO Freight Marked Up"]),
                        royalty: toNumber(row["PO Royalty"]),
                        rebate: toNumber(row["PO Rebate"]),
                        artCharge: toNumber(row["PO Art Charge"]),
                        vasCharge: toNumber(row["PO VAS Charge"]),
                        otherCharge: toNumber(row["PO Other Charge"]),
                        purchaseOrderAttachment: [],
                        purchaseOrderHistory: parseJsonArray(row["PO History JSON"]),
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                    salesOrder.purchaseOrders.push(purchaseOrder);
                }
            }
        });

        return Array.from(projectMap.values());
    }

    function parseWorkbookData(wb) {
        return {
            projects: rebuildProjectsFromRows(parseSheetJson(wb, "Projects")),
            tasks: parseSheetJson(wb, "Tasks").filter(row => row["Task Name"]).map(row => ({
                taskId: row["Task ID"] || Date.now() + Math.random(),
                taskName: row["Task Name"] || "",
                dueDate: row["Due Date"] || "",
                priority: row.Priority || "mid",
                linkedProject: row["Linked Project"] || "",
                notes: row.Notes || "",
                isDone: String(row["Is Done"] || "").toLowerCase() === "yes",
                createdAt: row["Created At"] || new Date().toISOString(),
                updatedAt: row["Updated At"] || new Date().toISOString()
            })),
            notes: parseSheetJson(wb, "Notes").filter(row => row.Body).map(row => ({
                noteId: row["Note ID"] || Date.now() + Math.random(),
                body: row.Body || "",
                color: row.Color || "yellow",
                createdAt: row["Created At"] || new Date().toISOString(),
                updatedAt: row["Updated At"] || new Date().toISOString()
            })),
            reminders: parseSheetJson(wb, "Reminders").filter(row => row.Name).map(row => ({
                id: row.ID || makeId("reminder"),
                name: row.Name || "",
                dateTime: row["Date Time"] || "",
                description: row.Description || "",
                createdAt: row["Created At"] || new Date().toISOString(),
                updatedAt: row["Updated At"] || new Date().toISOString()
            })),
            guidelines: parseSheetJson(wb, "Guidelines").filter(row => row.Name).map(row => ({
                id: row.ID || makeId("guideline"),
                name: row.Name || "",
                description: row.Description || "",
                links: parseJsonArray(row["Links JSON"]),
                attachments: [],
                createdAt: row["Created At"] || new Date().toISOString(),
                updatedAt: row["Updated At"] || new Date().toISOString()
            })),
            links: parseSheetJson(wb, "Important Links").filter(row => row.Name || row.URL).map(row => ({
                id: row.ID || makeId("link"),
                name: row.Name || "",
                url: row.URL || "",
                createdAt: row["Created At"] || new Date().toISOString(),
                updatedAt: row["Updated At"] || new Date().toISOString()
            })),
            attachmentIndex: parseSheetJson(wb, "Attachment Index")
        };
    }

    async function readWorkbookFromFile(fileOrBlob) {
        const buffer = await fileOrBlob.arrayBuffer();
        const wb = XLSX.read(buffer, { type: "array" });
        return parseWorkbookData(wb);
    }

    async function readProjectZip(file) {
        const zip = await JSZip.loadAsync(file);
        const xlsxName = Object.keys(zip.files).find(name => name.toLowerCase().endsWith(".xlsx"));
        if (!xlsxName) throw new Error("No Excel file found in the ZIP package.");
        const workbookBlob = await zip.file(xlsxName).async("blob");
        const parsed = await readWorkbookFromFile(workbookBlob);

        for (const row of parsed.attachmentIndex || []) {
            const zipPath = row["Zip Path"];
            if (!zipPath || !zip.file(zipPath)) continue;
            const buffer = await zip.file(zipPath).async("arraybuffer");
            const dataUrl = arrayBufferToDataUrl(buffer, row["File Type"] || "application/octet-stream");
            const payload = {
                id: row["Attachment ID"] || makeId("file"),
                name: row["File Name"] || "attachment",
                text: row["File Name"] || "attachment",
                createdAt: row["Created At"] || new Date().toISOString(),
                type: "manual",
                fileType: row["File Type"] || "application/octet-stream",
                fileSize: Number(row["File Size"] || 0) || 0,
                dataUrl
            };

            if (row.Scope === "Project") {
                const project = parsed.projects.find(p => normalizeText(p.projectId) === normalizeText(row["Project ID"]));
                if (project) project.projectAttachment.push(payload);
            } else if (row.Scope === "Sales Order") {
                const project = parsed.projects.find(p => normalizeText(p.projectId) === normalizeText(row["Project ID"]));
                const so = project?.salesOrders.find(item => normalizeText(item.soNumber || item.soId) === normalizeText(row["SO Number"]));
                if (so) so.salesOrderAttachment.push(payload);
            } else if (row.Scope === "Purchase Order") {
                const project = parsed.projects.find(p => normalizeText(p.projectId) === normalizeText(row["Project ID"]));
                const so = project?.salesOrders.find(item => normalizeText(item.soNumber || item.soId) === normalizeText(row["SO Number"]));
                const po = so?.purchaseOrders.find(item => normalizeText(item.poId || item.vendorPO) === normalizeText(row["PO ID"]));
                if (po) po.purchaseOrderAttachment.push(payload);
            } else if (row.Scope === "Guideline") {
                const guideline = parsed.guidelines.find(item => item.id === row["Guideline ID"]);
                if (guideline) guideline.attachments.push({
                    id: payload.id,
                    name: payload.name,
                    dataUrl: payload.dataUrl,
                    fileType: payload.fileType,
                    fileSize: payload.fileSize,
                    createdAt: payload.createdAt
                });
            }
        }

        return parsed;
    }

    function findDuplicates(importedProjects, existingProjects) {
        const duplicates = { projects: [], salesOrders: [], purchaseOrders: [] };
        const existingProjectMap = new Map(existingProjects.map(item => [normalizeText(item.projectId), item]));
        const existingSOSet = new Set();
        const existingPOSet = new Set();
        existingProjects.forEach(project => {
            (project.salesOrders || []).forEach(so => {
                existingSOSet.add(normalizeText(so.soNumber || so.soId));
                (so.purchaseOrders || []).forEach(po => existingPOSet.add(normalizeText(po.poId || po.vendorPO)));
            });
        });

        importedProjects.forEach(project => {
            if (existingProjectMap.has(normalizeText(project.projectId))) duplicates.projects.push(project.projectId);
            (project.salesOrders || []).forEach(so => {
                if (existingSOSet.has(normalizeText(so.soNumber || so.soId))) duplicates.salesOrders.push(so.soNumber || so.soId);
                (so.purchaseOrders || []).forEach(po => {
                    if (existingPOSet.has(normalizeText(po.poId || po.vendorPO))) duplicates.purchaseOrders.push(po.poId || po.vendorPO);
                });
            });
        });

        duplicates.projects = [...new Set(duplicates.projects.filter(Boolean))];
        duplicates.salesOrders = [...new Set(duplicates.salesOrders.filter(Boolean))];
        duplicates.purchaseOrders = [...new Set(duplicates.purchaseOrders.filter(Boolean))];
        return duplicates;
    }

    function mergeById(existingRows, importedRows, getKey) {
        const map = new Map(existingRows.map(item => [normalizeText(getKey(item)), item]));
        importedRows.forEach(item => {
            const key = normalizeText(getKey(item));
            if (!key) return;
            if (map.has(key)) Object.assign(map.get(key), deepClone(item));
            else existingRows.unshift(deepClone(item));
        });
        return existingRows;
    }

    function mergeProjectEntity(existingProject, importedProject, mode) {
        if (mode === "overwrite") {
            return deepClone(importedProject);
        }

        const merged = { ...existingProject, ...deepClone(importedProject) };
        merged.projectAttachment = mergeAttachmentArrays(existingProject.projectAttachment || [], importedProject.projectAttachment || []);
        merged.orderRemarks = mergeSimpleArray(existingProject.orderRemarks || [], importedProject.orderRemarks || []);
        merged.orderHistory = mergeSimpleArray(existingProject.orderHistory || [], importedProject.orderHistory || []);
        merged.salesOrders = deepClone(existingProject.salesOrders || []);

        (importedProject.salesOrders || []).forEach(importedSO => {
            const soKey = normalizeText(importedSO.soNumber || importedSO.soId);
            const existingSOIndex = merged.salesOrders.findIndex(item => normalizeText(item.soNumber || item.soId) === soKey);
            if (existingSOIndex === -1) {
                merged.salesOrders.push(deepClone(importedSO));
                return;
            }
            const existingSO = merged.salesOrders[existingSOIndex];
            const mergedSO = { ...existingSO, ...deepClone(importedSO) };
            mergedSO.salesOrderAttachment = mergeAttachmentArrays(existingSO.salesOrderAttachment || [], importedSO.salesOrderAttachment || []);
            mergedSO.salesOrderRemarks = mergeSimpleArray(existingSO.salesOrderRemarks || [], importedSO.salesOrderRemarks || []);
            mergedSO.salesOrderHistory = mergeSimpleArray(existingSO.salesOrderHistory || [], importedSO.salesOrderHistory || []);
            mergedSO.purchaseOrders = deepClone(existingSO.purchaseOrders || []);

            (importedSO.purchaseOrders || []).forEach(importedPO => {
                const poKey = normalizeText(importedPO.poId || importedPO.vendorPO);
                const existingPOIndex = mergedSO.purchaseOrders.findIndex(item => normalizeText(item.poId || item.vendorPO) === poKey);
                if (existingPOIndex === -1) {
                    mergedSO.purchaseOrders.push(deepClone(importedPO));
                    return;
                }
                const existingPO = mergedSO.purchaseOrders[existingPOIndex];
                const mergedPO = { ...existingPO, ...deepClone(importedPO) };
                mergedPO.purchaseOrderAttachment = mergeAttachmentArrays(existingPO.purchaseOrderAttachment || [], importedPO.purchaseOrderAttachment || []);
                mergedPO.poNotes = mergeSimpleArray(existingPO.poNotes || [], importedPO.poNotes || []);
                mergedPO.trackingNumbers = mergeSimpleArray(existingPO.trackingNumbers || [], importedPO.trackingNumbers || []);
                mergedPO.trackingNumbersList = mergeSimpleArray(existingPO.trackingNumbersList || [], importedPO.trackingNumbersList || []);
                mergedPO.shippingAddressList = mergeSimpleArray(existingPO.shippingAddressList || [], importedPO.shippingAddressList || []);
                mergedPO.purchaseOrderHistory = mergeSimpleArray(existingPO.purchaseOrderHistory || [], importedPO.purchaseOrderHistory || []);
                mergedSO.purchaseOrders[existingPOIndex] = mergedPO;
            });

            merged.salesOrders[existingSOIndex] = mergedSO;
        });
        return merged;
    }

    function mergeAttachmentArrays(existingRows, importedRows) {
        const merged = deepClone(existingRows || []);
        (importedRows || []).forEach(item => {
            const key = normalizeText(item.id || item.name);
            const index = merged.findIndex(entry => normalizeText(entry.id || entry.name) === key);
            if (index >= 0) merged[index] = deepClone(item);
            else merged.unshift(deepClone(item));
        });
        return merged;
    }

    function mergeSimpleArray(existingRows, importedRows) {
        const merged = [...deepClone(existingRows || [])];
        (importedRows || []).forEach(item => {
            const serialized = JSON.stringify(item);
            if (!merged.some(entry => JSON.stringify(entry) === serialized)) merged.push(deepClone(item));
        });
        return merged;
    }

    async function applyImportedData(parsed, duplicateMode) {
        const existingProjects = getProjects();
        const importedProjects = parsed.projects || [];
        const nextProjects = deepClone(existingProjects);

        importedProjects.forEach(importedProject => {
            const projectKey = normalizeText(importedProject.projectId);
            const existingIndex = nextProjects.findIndex(item => normalizeText(item.projectId) === projectKey);
            if (existingIndex === -1) nextProjects.unshift(deepClone(importedProject));
            else nextProjects[existingIndex] = mergeProjectEntity(nextProjects[existingIndex], importedProject, duplicateMode);
        });

        saveProjects(nextProjects);

        const tasks = mergeById(deepClone(getTasks()), parsed.tasks || [], item => item.taskId || item.taskName);
        saveTasks(tasks);

        const notes = mergeById(deepClone(getNotes()), parsed.notes || [], item => item.noteId || item.body);
        saveNotes(notes);

        const reminders = mergeById(deepClone(getReminders()), parsed.reminders || [], item => item.id || item.name);
        saveReminders(reminders);

        const guidelines = mergeById(deepClone(getGuidelines()), parsed.guidelines || [], item => item.id || item.name);
        saveGuidelines(guidelines);

        const links = mergeById(deepClone(getLinks()), parsed.links || [], item => item.id || item.url || item.name);
        saveLinks(links);

        document.dispatchEvent(new CustomEvent("pm:home-data-changed"));
    }

    async function importWorkbookFile(file) {
        const parsed = await readWorkbookFromFile(file);
        const duplicates = findDuplicates(parsed.projects || [], getProjects());
        let mode = "update";
        if (duplicates.projects.length || duplicates.salesOrders.length || duplicates.purchaseOrders.length) {
            mode = await showDuplicateModal(duplicates);
            if (!mode) return;
        }
        await applyImportedData(parsed, mode);
        alert("Import completed.");
    }

    async function importProjectPackage(file) {
        const parsed = await readProjectZip(file);
        const duplicates = findDuplicates(parsed.projects || [], getProjects());
        let mode = "update";
        if (duplicates.projects.length || duplicates.salesOrders.length || duplicates.purchaseOrders.length) {
            mode = await showDuplicateModal(duplicates);
            if (!mode) return;
        }
        await applyImportedData(parsed, mode);
        alert("Project package imported successfully.");
    }

    function createOverlayBase(title, subtitle = "") {
        const overlay = document.createElement("div");
        overlay.className = "modal";
        overlay.innerHTML = `
            <div class="modal-content" style="width:min(720px,92vw);max-height:90vh;">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close-btn" type="button">✕</button>
                </div>
                <div class="modal-body">
                    ${subtitle ? `<p style="color:#6b7280;">${subtitle}</p>` : ""}
                </div>
            </div>
        `;
        document.body.appendChild(overlay);
        const close = () => overlay.remove();
        overlay.addEventListener("click", event => {
            if (event.target === overlay) close();
        });
        overlay.querySelector(".modal-close-btn").addEventListener("click", close);
        return { overlay, body: overlay.querySelector(".modal-body"), close };
    }

    function showChoiceModal(title, subtitle, options) {
        return new Promise(resolve => {
            const { overlay, body, close } = createOverlayBase(title, subtitle);
            const wrap = document.createElement("div");
            wrap.style.display = "grid";
            wrap.style.gridTemplateColumns = "repeat(auto-fit, minmax(160px, 1fr))";
            wrap.style.gap = "12px";
            options.forEach(option => {
                const button = document.createElement("button");
                button.className = "btn-outline";
                button.type = "button";
                button.style.minHeight = "84px";
                button.style.display = "flex";
                button.style.flexDirection = "column";
                button.style.alignItems = "flex-start";
                button.style.justifyContent = "center";
                button.innerHTML = `<strong>${option.label}</strong><span style="font-size:12px;color:#6b7280;">${option.description || ""}</span>`;
                button.addEventListener("click", () => {
                    close();
                    resolve(option.value);
                });
                wrap.appendChild(button);
            });
            body.appendChild(wrap);
            const cleanup = () => resolve(null);
            overlay.querySelector(".modal-close-btn").addEventListener("click", cleanup, { once: true });
            overlay.addEventListener("click", event => {
                if (event.target === overlay) cleanup();
            }, { once: true });
        });
    }

    function showDuplicateModal(duplicates) {
        return new Promise(resolve => {
            const { overlay, body, close } = createOverlayBase("Duplicate Items Found", "Matching Project ID, Sales Order Number, or Purchase Order Number already exists.");
            const summary = document.createElement("div");
            summary.innerHTML = `
                <div style="display:grid;gap:8px;margin-bottom:16px;">
                    <div><strong>Projects:</strong> ${duplicates.projects.length ? duplicates.projects.join(", ") : "None"}</div>
                    <div><strong>Sales Orders:</strong> ${duplicates.salesOrders.length ? duplicates.salesOrders.join(", ") : "None"}</div>
                    <div><strong>Purchase Orders:</strong> ${duplicates.purchaseOrders.length ? duplicates.purchaseOrders.join(", ") : "None"}</div>
                </div>
            `;
            body.appendChild(summary);
            const footer = document.createElement("div");
            footer.className = "modal-footer";
            footer.innerHTML = `
                <button class="btn-outline" type="button" data-mode="update">Update Existing</button>
                <button class="btn-danger" type="button" data-mode="overwrite">Overwrite Existing</button>
                <button class="btn-outline" type="button" data-mode="cancel">Cancel</button>
            `;
            body.appendChild(footer);
            footer.addEventListener("click", event => {
                const button = event.target.closest("button[data-mode]");
                if (!button) return;
                const mode = button.dataset.mode;
                close();
                resolve(mode === "cancel" ? null : mode);
            });
            overlay.querySelector(".modal-close-btn").addEventListener("click", () => resolve(null), { once: true });
        });
    }

    function showItemSelectionModal(projects) {
        return new Promise(resolve => {
            const { overlay, body, close } = createOverlayBase("Export Items", "Select one or more Projects, Sales Orders, or Purchase Orders to export.");
            let mode = "project";
            let selected = new Set();

            const modeRow = document.createElement("div");
            modeRow.style.display = "flex";
            modeRow.style.gap = "8px";
            modeRow.style.flexWrap = "wrap";
            [
                { value: "project", label: "Projects" },
                { value: "salesOrder", label: "Sales Orders" },
                { value: "purchaseOrder", label: "Purchase Orders" }
            ].forEach(item => {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "btn-outline";
                button.dataset.mode = item.value;
                button.textContent = item.label;
                if (item.value === mode) button.style.borderColor = "#2563eb";
                modeRow.appendChild(button);
            });

            const search = document.createElement("input");
            search.type = "text";
            search.placeholder = "Search item...";
            search.style.width = "100%";
            search.style.minHeight = "42px";
            search.style.padding = "10px 12px";
            search.style.border = "1px solid #cbd5e1";
            search.style.borderRadius = "10px";

            const list = document.createElement("div");
            list.style.maxHeight = "420px";
            list.style.overflow = "auto";
            list.style.border = "1px solid #e5e7eb";
            list.style.borderRadius = "12px";
            list.style.padding = "10px";
            list.style.display = "grid";
            list.style.gap = "8px";

            const footer = document.createElement("div");
            footer.className = "modal-footer";
            footer.innerHTML = `
                <button class="btn-outline" type="button" data-action="select-all">Select All Visible</button>
                <button class="btn-outline" type="button" data-action="clear">Clear</button>
                <button class="btn-primary" type="button" data-action="export">Export Selected</button>
            `;

            function currentItems() {
                if (mode === "project") {
                    return projects.map(project => ({
                        key: project.projectId,
                        title: project.projectId || "Untitled Project",
                        meta: project.opportunityName || ""
                    }));
                }
                if (mode === "salesOrder") {
                    return projects.flatMap(project => (project.salesOrders || []).map(so => ({
                        key: so.soNumber || so.soId,
                        title: so.soNumber || so.soId || "Sales Order",
                        meta: `${project.projectId || "-"} · ${so.clientName || ""}`
                    })));
                }
                return projects.flatMap(project => (project.salesOrders || []).flatMap(so => (so.purchaseOrders || []).map(po => ({
                    key: po.poId || po.vendorPO,
                    title: po.poId || po.vendorPO || "Purchase Order",
                    meta: `${project.projectId || "-"} · ${so.soNumber || so.soId || "-"} · ${po.vendorName || ""}`
                }))));
            }

            function renderList() {
                const query = normalizeText(search.value);
                const items = currentItems().filter(item => !query || normalizeText(`${item.title} ${item.meta}`).includes(query));
                list.innerHTML = items.length ? items.map(item => `
                    <label style="display:flex;align-items:flex-start;gap:10px;padding:10px;border:1px solid #e5e7eb;border-radius:10px;cursor:pointer;">
                        <input type="checkbox" value="${escapeHtml(item.key)}" ${selected.has(normalizeText(item.key)) ? "checked" : ""}>
                        <span>
                            <strong>${escapeHtml(item.title)}</strong><br>
                            <span style="font-size:12px;color:#6b7280;">${escapeHtml(item.meta)}</span>
                        </span>
                    </label>
                `).join("") : `<div class="empty-text">No items found.</div>`;
            }

            function escapeHtml(value) {
                const div = document.createElement("div");
                div.textContent = value ?? "";
                return div.innerHTML;
            }

            modeRow.addEventListener("click", event => {
                const button = event.target.closest("button[data-mode]");
                if (!button) return;
                mode = button.dataset.mode;
                selected = new Set();
                modeRow.querySelectorAll("button[data-mode]").forEach(btn => {
                    btn.style.borderColor = btn.dataset.mode === mode ? "#2563eb" : "#cbd5e1";
                });
                renderList();
            });

            search.addEventListener("input", renderList);
            list.addEventListener("change", event => {
                const checkbox = event.target.closest("input[type='checkbox']");
                if (!checkbox) return;
                const key = normalizeText(checkbox.value);
                if (checkbox.checked) selected.add(key);
                else selected.delete(key);
            });

            footer.addEventListener("click", event => {
                const button = event.target.closest("button[data-action]");
                if (!button) return;
                const action = button.dataset.action;
                const visibleKeys = Array.from(list.querySelectorAll("input[type='checkbox']")).map(input => normalizeText(input.value));
                if (action === "select-all") {
                    visibleKeys.forEach(key => selected.add(key));
                    renderList();
                } else if (action === "clear") {
                    selected.clear();
                    renderList();
                } else if (action === "export") {
                    if (!selected.size) {
                        alert("Please select at least one item.");
                        return;
                    }
                    close();
                    resolve({ mode, selectedIds: Array.from(selected) });
                }
            });

            body.appendChild(modeRow);
            body.appendChild(search);
            body.appendChild(list);
            body.appendChild(footer);
            renderList();

            overlay.querySelector(".modal-close-btn").addEventListener("click", () => resolve(null), { once: true });
        });
    }

    function chooseFile(accept) {
        return new Promise(resolve => {
            const input = document.createElement("input");
            input.type = "file";
            input.accept = accept;
            input.addEventListener("change", () => resolve(input.files?.[0] || null), { once: true });
            input.click();
        });
    }

    async function handleImport() {
        if (!libsReady()) return alert("Import tools are still loading. Please try again.");
        const choice = await showChoiceModal("Import Data", "Choose the kind of file you want to import.", [
            { value: "excel", label: "Excel", description: "Import workbook sheets only." },
            { value: "project", label: "Project", description: "Import ZIP package with workbook and attachments." }
        ]);
        if (!choice) return;
        const file = await chooseFile(choice === "project" ? ".zip" : ".xlsx,.xls");
        if (!file) return;
        try {
            if (choice === "project") await importProjectPackage(file);
            else await importWorkbookFile(file);
        } catch (error) {
            console.error(error);
            alert(`Import failed: ${error.message || error}`);
        }
    }

    async function handleExport() {
        if (!libsReady()) return alert("Export tools are still loading. Please try again.");
        const choice = await showChoiceModal("Export Data", "Choose what you want to export.", [
            { value: "item", label: "Item", description: "Export selected Projects, Sales Orders, or Purchase Orders." },
            { value: "excel", label: "Excel", description: "Export all sheets except attachments." },
            { value: "project", label: "Project", description: "Export workbook and attachments in one ZIP file." }
        ]);
        if (!choice) return;
        if (choice === "item") return exportSelectedItems();
        if (choice === "excel") return exportAllExcel();
        return exportProjectZip();
    }


    function getCustomFieldDefs(scope, settingsOverride) {
        const base = settingsOverride || (typeof PMSettings !== "undefined" && PMSettings.getSettings ? PMSettings.getSettings() : {});
        return Array.isArray(base?.customFields?.[scope]) ? base.customFields[scope] : [];
    }

    function customDetailMap(value) {
        const mapFromArray = list => list.reduce((acc, item) => {
            const fieldId = String(item?.fieldId || item?.id || "").trim();
            const label = String(item?.label || "").trim();
            const fieldValue = item?.value ?? "";
            if (fieldId) acc[fieldId] = fieldValue;
            if (label) acc[label] = fieldValue;
            return acc;
        }, {});

        if (Array.isArray(value)) return mapFromArray(value);

        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed) return {};
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) return mapFromArray(parsed);
                if (parsed && typeof parsed === "object") return { ...parsed };
            } catch {}
            return {};
        }

        if (value && typeof value === "object") return { ...value };
        return {};
    }

    function normalizeCustomCellValue(value, def) {
        if (Array.isArray(value)) {
            const map = customDetailMap(value);
            return map[def?.id] ?? map[def?.fieldId] ?? map[def?.label] ?? "";
        }
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (!trimmed) return "";
            if ((trimmed.startsWith("[") && trimmed.endsWith("]")) || (trimmed.startsWith("{") && trimmed.endsWith("}"))) {
                const map = customDetailMap(trimmed);
                const extracted = map[def?.id] ?? map[def?.fieldId] ?? map[def?.label];
                if (extracted !== undefined) return extracted;
            }
            return value;
        }
        return value ?? "";
    }

    function applyCustomColumns(row, prefix, customDetails, settingsOverride) {
        const scope = prefix === "Project" ? "project" : prefix === "SO" ? "salesOrder" : "purchaseOrder";
        const defs = getCustomFieldDefs(scope, settingsOverride);
        const values = customDetailMap(customDetails);
        defs.forEach(def => {
            row[`${prefix} Custom - ${def.label}`] = values[def.id] ?? values[def.fieldId] ?? values[def.label] ?? "";
        });
        return row;
    }

    const _projectRowsFromHierarchy = projectRowsFromHierarchy;
    projectRowsFromHierarchy = function(projects, settingsOverride) {
        const rows = _projectRowsFromHierarchy(projects);
        return rows.map(row => {
            const project = (projects || []).find(p => String(p.projectId || "") === String(row["Project ID"] || ""));
            const so = project?.salesOrders?.find(item => String(item.soNumber || item.soId || "") === String(row["SO Number"] || row["SO ID"] || ""));
            const po = so?.purchaseOrders?.find(item => String(item.poId || item.vendorPO || "") === String(row["PO ID"] || row["PO Vendor PO"] || ""));
            applyCustomColumns(row, "Project", project?.customDetails || [], settingsOverride);
            applyCustomColumns(row, "SO", so?.customDetails || [], settingsOverride);
            applyCustomColumns(row, "PO", po?.customDetails || [], settingsOverride);
            return row;
        });
    };

    const _sheetRowsForExport = sheetRowsForExport;
    sheetRowsForExport = function(data) {
        const sheets = _sheetRowsForExport(data);
        sheets.Projects = projectRowsFromHierarchy(data.projects || [], data.settings);
        sheets.Settings = [{
            Theme: data.settings?.theme || "",
            "Groups JSON": JSON.stringify(data.settings?.groups || {}),
            "Field Labels JSON": JSON.stringify(data.settings?.fieldLabels || {}),
            "Custom Fields JSON": JSON.stringify(data.settings?.customFields || {}),
            "Calculations JSON": JSON.stringify(data.settings?.calculations || {})
        }];
        return sheets;
    };

    const _rebuildProjectsFromRows = rebuildProjectsFromRows;
    rebuildProjectsFromRows = function(rows, settingsOverride) {
        const projects = _rebuildProjectsFromRows(rows);
        const projectDefs = getCustomFieldDefs("project", settingsOverride);
        const soDefs = getCustomFieldDefs("salesOrder", settingsOverride);
        const poDefs = getCustomFieldDefs("purchaseOrder", settingsOverride);

        projects.forEach(project => {
            const projectRow = rows.find(row => String(row["Project ID"] || "").trim() === String(project.projectId || "").trim()) || {};
            project.customDetails = projectDefs.map(def => ({ fieldId: def.id, label: def.label, type: def.type, value: normalizeCustomCellValue(projectRow[`Project Custom - ${def.label}`], def) }));
            (project.salesOrders || []).forEach(so => {
                const soRow = rows.find(row => String(row["Project ID"] || "").trim() === String(project.projectId || "").trim() && String(row["SO Number"] || row["SO ID"] || "").trim() === String(so.soNumber || so.soId || "").trim()) || {};
                so.customDetails = soDefs.map(def => ({ fieldId: def.id, label: def.label, type: def.type, value: normalizeCustomCellValue(soRow[`SO Custom - ${def.label}`], def) }));
                (so.purchaseOrders || []).forEach(po => {
                    const poRow = rows.find(row => String(row["Project ID"] || "").trim() === String(project.projectId || "").trim() && String(row["SO Number"] || row["SO ID"] || "").trim() === String(so.soNumber || so.soId || "").trim() && String(row["PO ID"] || row["PO Vendor PO"] || "").trim() === String(po.poId || po.vendorPO || "").trim()) || {};
                    po.customDetails = poDefs.map(def => ({ fieldId: def.id, label: def.label, type: def.type, value: normalizeCustomCellValue(poRow[`PO Custom - ${def.label}`], def) }));
                });
            });
        });

        return projects;
    };

    const _parseWorkbookData = parseWorkbookData;
    parseWorkbookData = function(wb) {
        const settingsSheet = parseSheetJson(wb, "Settings");
        let importedSettings = null;
        if (settingsSheet.length) {
            const row = settingsSheet[0];
            importedSettings = {
                theme: row.Theme || "sky",
                groups: parseJsonArray(row["Groups JSON"]) || {},
                fieldLabels: {},
                customFields: {},
                calculations: {}
            };
            try { importedSettings.groups = JSON.parse(row["Groups JSON"] || "{}") || {}; } catch {}
            try { importedSettings.fieldLabels = JSON.parse(row["Field Labels JSON"] || "{}") || {}; } catch {}
            try { importedSettings.customFields = JSON.parse(row["Custom Fields JSON"] || "{}") || {}; } catch {}
            try { importedSettings.calculations = JSON.parse(row["Calculations JSON"] || "{}") || {}; } catch {}
        }
        const parsed = _parseWorkbookData(wb);
        parsed.settings = importedSettings;
        parsed.projects = rebuildProjectsFromRows(parseSheetJson(wb, "Projects"), importedSettings || (typeof PMSettings !== "undefined" && PMSettings.getSettings ? PMSettings.getSettings() : null));
        return parsed;
    };

    const _applyImportedData = applyImportedData;
    applyImportedData = async function(parsed, duplicateMode) {
        await _applyImportedData(parsed, duplicateMode);
        if (parsed?.settings && typeof PMSettings !== "undefined" && PMSettings.saveSettings) {
            PMSettings.saveSettings(parsed.settings);
        }
    };


    function init() {
        const importBtn = document.getElementById("import-data-btn");
        const exportBtn = document.getElementById("export-data-btn");
        if (importBtn) importBtn.addEventListener("click", handleImport);
        if (exportBtn) exportBtn.addEventListener("click", handleExport);

        window.DataTransferManager = {
            downloadTemplate,
            handleImport,
            handleExport,
            exportProjectZip,
            exportAllExcel,
            exportSelectedItems
        };
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
