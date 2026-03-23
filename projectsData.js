/**
 * File: apps/projects/projectsData.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

const ProjectsDB = {
    storageKey: "pm_projects_v5",
    poColumnsKey: "pm_po_columns_v2",

    getProjects() {
        return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    },

    saveProjects(projects) {
        localStorage.setItem(this.storageKey, JSON.stringify(projects));

        if (typeof document !== "undefined") {
            document.dispatchEvent(new CustomEvent("pm:projects-changed"));
        }
    },

    getProjectById(projectId) {
        return this.getProjects().find(project => project.projectId === projectId) || null;
    },

    parseNumber(value) {
        const n = Number(value);
        return Number.isFinite(n) ? n : 0;
    },

    formatMoney(value) {
        const n = this.parseNumber(value);
        return n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },

    formatPercent(value) {
        const n = this.parseNumber(value) * 100;
        return `${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
    },

    createListItem(text, type = "manual") {
        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function"
            ? PMUser.getDisplayName()
            : "Guest";
        return {
            id: `ITEM-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            text,
            type,
            userName: actorName,
            createdAt: new Date().toISOString()
        };
    },

    createAttachmentItem(fileName, fileType, dataUrl) {
        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function"
            ? PMUser.getDisplayName()
            : "Guest";
        return {
            id: `FILE-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: fileName,
            type: fileType,
            dataUrl,
            uploadedBy: actorName,
            createdAt: new Date().toISOString()
        };
    },

    getSalesOrderSlaLabel(ebsShipDate) {
        if (!ebsShipDate) return "No EBS Date";

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const ebs = new Date(ebsShipDate);
        if (Number.isNaN(ebs.getTime())) return "No EBS Date";
        ebs.setHours(0, 0, 0, 0);

        const diff = Math.floor((today - ebs) / (1000 * 60 * 60 * 24));
        if (diff > 0) return `OSLA ${diff} ${diff === 1 ? "Day" : "Days"}`;
        return "On Time";
    },

    ensureArrayField(entity, fieldName) {
        if (!Array.isArray(entity[fieldName])) entity[fieldName] = [];
    },

    createPurchaseOrder(data) {
        return {
            poId: data.poId || `PO-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            vendorPO: data.vendorPO || "",
            vendorName: data.vendorName || "",
            itemDescriptions: data.itemDescriptions || "",
            poType: data.poType || "Blanks",
            storage: data.storage || "no",
            shipDate: data.shipDate || "",
            inHandsDate: data.inHandsDate || "",
            poStatus: data.poStatus || "Pending Confirmation",
            shipmentStatus: data.shipmentStatus || "",
            shipmentNotification: data.shipmentNotification || "no",
            shippingMethod: data.shippingMethod || "",
            shipToAddress: data.shipToAddress || "",
poNotes: Array.isArray(data.poNotes) ? data.poNotes : [],
trackingNumbers: Array.isArray(data.trackingNumbers) ? data.trackingNumbers : [],
trackingNumbersList: Array.isArray(data.trackingNumbersList) ? data.trackingNumbersList : [],
shippingAddressList: Array.isArray(data.shippingAddressList) ? data.shippingAddressList : [],
vendorPOCost: this.parseNumber(data.vendorPOCost),
            freightEstimate: this.parseNumber(data.freightEstimate),
            freightMarkedUp: this.parseNumber(data.freightMarkedUp),
            royalty: this.parseNumber(data.royalty),
            rebate: this.parseNumber(data.rebate),
            artCharge: this.parseNumber(data.artCharge),
            vasCharge: this.parseNumber(data.vasCharge),
            otherCharge: this.parseNumber(data.otherCharge),
            purchaseOrderAttachment: Array.isArray(data.purchaseOrderAttachment) ? data.purchaseOrderAttachment : [],
            purchaseOrderHistory: Array.isArray(data.purchaseOrderHistory) ? data.purchaseOrderHistory : [],
            customDetails: Array.isArray(data.customDetails) ? data.customDetails : [],
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    },

    createSalesOrder(data) {
        return {
           soId: data.soId || `SO-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        soNumber: data.soNumber || "",
        prebill: data.prebill || "no",
orderStatus: data.orderStatus || "New Order Entry",
priority: data.priority || "normal",
            salesPerson: data.salesPerson || "",
            psaName: data.psaName || "",
            ebsShipDate: data.ebsShipDate || "",
            inHandsDate: data.inHandsDate || "",
            sla: this.getSalesOrderSlaLabel(data.ebsShipDate || ""),
            salesOrderAttachment: Array.isArray(data.salesOrderAttachment) ? data.salesOrderAttachment : [],
            salesOrderHistory: Array.isArray(data.salesOrderHistory) ? data.salesOrderHistory : [],
            salesOrderRemarks: Array.isArray(data.salesOrderRemarks) ? data.salesOrderRemarks : [],
            desiredFreightMargin: this.parseNumber(data.desiredFreightMargin),
            invoiceDate: data.invoiceDate || "",
            invoiceNumber: data.invoiceNumber || "",
            clientName: data.clientName || "",
            clientAccount: data.clientAccount || "",
            clientEmail: data.clientEmail || "",
            clientPO: data.clientPO || "",
            mppo: data.mppo || "",
            ebsSubTotal: this.parseNumber(data.ebsSubTotal),
            freightCharge: this.parseNumber(data.freightCharge),
            otherRevenue: this.parseNumber(data.otherRevenue),
            purchaseOrders: Array.isArray(data.purchaseOrders) ? data.purchaseOrders : [],
            customDetails: Array.isArray(data.customDetails) ? data.customDetails : [],
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    },

createProject(data) {
    const projects = this.getProjects();

    const project = {
        projectId: data.projectId || "",
        opportunityName: data.opportunityName || "",
        priority: data.priority || "normal",
        orderType: data.orderType || "full",
        orderDate: data.orderDate || "",
        orderStatus: data.orderStatus || "New Order Entry",
        orderRemarks: Array.isArray(data.orderRemarks) ? data.orderRemarks : [],
        orderHistory: Array.isArray(data.orderHistory) ? data.orderHistory : [],
        projectAttachment: Array.isArray(data.projectAttachment) ? data.projectAttachment : [],
        salesOrders: Array.isArray(data.salesOrders) ? data.salesOrders : [],
        isInvoiced: !!data.isInvoiced,
        customDetails: Array.isArray(data.customDetails) ? data.customDetails : [],
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    projects.unshift(project);
    this.saveProjects(projects);
    return project;
},

    updateProject(originalProjectId, payload) {
        const projects = this.getProjects();
        const project = projects.find(p => p.projectId === originalProjectId);
        if (!project) return null;

        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        Object.assign(project, {
            projectId: payload.projectId || "",
            opportunityName: payload.opportunityName || "",
            priority: payload.priority || "normal",
            orderType: payload.orderType || "full",
            orderDate: payload.orderDate || "",
            orderStatus: payload.orderStatus || "New Order Entry",
            orderRemarks: Array.isArray(payload.orderRemarks) ? payload.orderRemarks : [],
            orderHistory: Array.isArray(payload.orderHistory) ? payload.orderHistory : [],
            projectAttachment: Array.isArray(payload.projectAttachment) ? payload.projectAttachment : [],
            salesOrders: Array.isArray(payload.salesOrders) ? payload.salesOrders : [],
            isInvoiced: !!payload.isInvoiced,
            createdBy: payload.createdBy || project.createdBy || actorName,
            updatedBy: actorName,
            customDetails: Array.isArray(payload.customDetails) ? payload.customDetails : [],
            updatedAt: new Date().toISOString()
        });

        this.saveProjects(projects);
        return project;
    },

    deleteProject(projectId) {
        const projects = this.getProjects().filter(project => project.projectId !== projectId);
        this.saveProjects(projects);
    },

    toggleInvoiced(projectId, isInvoiced) {
        const projects = this.getProjects();
        const project = projects.find(p => p.projectId === projectId);
        if (!project) return;

        project.isInvoiced = isInvoiced;
        project.updatedAt = new Date().toISOString();
        this.saveProjects(projects);
    },

    calcPurchaseOrderCogs(po) {
        return this.parseNumber(po.vendorPOCost)
            + this.parseNumber(po.freightEstimate)
            + this.parseNumber(po.royalty)
            + this.parseNumber(po.artCharge)
            + this.parseNumber(po.vasCharge)
            + this.parseNumber(po.otherCharge)
            - this.parseNumber(po.rebate);
    },

    calcSalesOrderTotals(so) {
        const purchaseOrders = Array.isArray(so.purchaseOrders) ? so.purchaseOrders : [];

        const totalVendorPOCost = purchaseOrders.reduce((sum, po) => sum + this.parseNumber(po.vendorPOCost), 0);
        const totalFreightEstimate = purchaseOrders.reduce((sum, po) => sum + this.parseNumber(po.freightEstimate), 0);
        const totalRoyalty = purchaseOrders.reduce((sum, po) => sum + this.parseNumber(po.royalty), 0);
        const totalRebate = purchaseOrders.reduce((sum, po) => sum + this.parseNumber(po.rebate), 0);
        const totalArtCharge = purchaseOrders.reduce((sum, po) => sum + this.parseNumber(po.artCharge), 0);
        const totalVASCharge = purchaseOrders.reduce((sum, po) => sum + this.parseNumber(po.vasCharge), 0);
        const totalOtherCharge = purchaseOrders.reduce((sum, po) => sum + this.parseNumber(po.otherCharge), 0);

        const totalCOGS =
            totalVendorPOCost +
            totalFreightEstimate +
            totalRoyalty +
            totalArtCharge +
            totalVASCharge +
            totalOtherCharge -
            totalRebate;

        const ebsSubTotal = this.parseNumber(so.ebsSubTotal);
        const freightCharge = this.parseNumber(so.freightCharge);
        const otherRevenue = this.parseNumber(so.otherRevenue);

        const totalRevenue = ebsSubTotal + freightCharge + otherRevenue;
        const grossMargin = totalRevenue - totalCOGS;

        const revenueMinusFreight = totalRevenue - freightCharge;
        const cogsMinusFreightEstimate = totalCOGS - totalFreightEstimate;

        const gmPreFreight = revenueMinusFreight !== 0
            ? (revenueMinusFreight - cogsMinusFreightEstimate) / revenueMinusFreight
            : 0;

        const gmWithFreight = totalRevenue !== 0 ? grossMargin / totalRevenue : 0;
        const startingMargin = gmPreFreight;
        const marginDifference = gmWithFreight - startingMargin;

        return {
            totalVendorPOCost,
            totalFreightEstimate,
            totalRoyalty,
            totalRebate,
            totalArtCharge,
            totalVASCharge,
            totalOtherCharge,
            totalCOGS,
            totalRevenue,
            grossMargin,
            gmPreFreight,
            gmWithFreight,
            startingMargin,
            marginDifference
        };
    },

    calcProjectTotals(project) {
        const salesOrders = Array.isArray(project.salesOrders) ? project.salesOrders : [];

        const totalEbsSubTotal = salesOrders.reduce((sum, so) => sum + this.parseNumber(so.ebsSubTotal), 0);
        const totalFreightCharge = salesOrders.reduce((sum, so) => sum + this.parseNumber(so.freightCharge), 0);
        const totalCOGS = salesOrders.reduce((sum, so) => sum + this.calcSalesOrderTotals(so).totalCOGS, 0);

        const marginValues = salesOrders.map(so => this.calcSalesOrderTotals(so).gmWithFreight);
        const averageMargin = marginValues.length
            ? marginValues.reduce((sum, val) => sum + val, 0) / marginValues.length
            : 0;

        const clientNames = [...new Set(salesOrders.map(so => so.clientName).filter(Boolean))];

        let clientName = "-";
        if (clientNames.length === 1) clientName = clientNames[0];
        if (clientNames.length > 1) clientName = `${clientNames[0]} +${clientNames.length - 1}`;

        const slaLabels = salesOrders.map(so => so.sla || this.getSalesOrderSlaLabel(so.ebsShipDate));
        const oslaDays = slaLabels
            .map(label => {
                const match = String(label).match(/OSLA\s+(\d+)/i);
                return match ? Number(match[1]) : 0;
            })
            .filter(n => n > 0);

        let projectSla = "No EBS Date";
        if (salesOrders.some(so => so.ebsShipDate)) projectSla = "On Time";
        if (oslaDays.length) {
            const maxDay = Math.max(...oslaDays);
            projectSla = `OSLA ${maxDay} ${maxDay === 1 ? "Day" : "Days"}`;
        }

        return {
            clientName,
            totalEbsSubTotal,
            totalFreightCharge,
            totalCOGS,
            averageMargin,
            projectSla
        };
    },

    getDefaultPoColumns() {
        return [
            "vendorPO",
            "vendorName",
            "itemDescriptions",
            "shipDate",
            "poStatus",
            "vendorPOCost"
        ];
    },

    getAllPoColumnDefs() {
        return [
            { key: "vendorPO", label: "Vendor #" },
            { key: "vendorName", label: "Vendor Name" },
            { key: "itemDescriptions", label: "Item Descriptions" },
            { key: "poType", label: "PO Type" },
            { key: "storage", label: "Storage" },
            { key: "shipDate", label: "Ship Date" },
            { key: "inHandsDate", label: "In Hands Date" },
            { key: "poStatus", label: "PO Status" },
            { key: "shipmentStatus", label: "Shipment Status" },
            { key: "shipmentNotification", label: "Shipment Notification" },
            { key: "shippingMethod", label: "Shipping Method" },
            { key: "shipToAddress", label: "Shipping Address" },
            { key: "poNotes", label: "PO Notes" },
            { key: "trackingNumbers", label: "Tracking Numbers" },
            { key: "vendorPOCost", label: "PO Cost" },
            { key: "freightEstimate", label: "Freight Estimate" },
            { key: "freightMarkedUp", label: "Freight Marked Up" },
            { key: "royalty", label: "Royalty" },
            { key: "rebate", label: "Rebate" },
            { key: "artCharge", label: "Art Charge" },
            { key: "vasCharge", label: "VAS Charge" },
            { key: "otherCharge", label: "Other Charge" },
            { key: "purchaseOrderAttachment", label: "Attachment" },
            { key: "purchaseOrderHistory", label: "History" }
        ];
    },

    getPoColumns() {
        return JSON.parse(localStorage.getItem(this.poColumnsKey)) || this.getDefaultPoColumns();
    },

    savePoColumns(columns) {
        localStorage.setItem(this.poColumnsKey, JSON.stringify(columns));
    }
};