
/**
 * File: apps/settings/settings.js
 * Purpose: Theme and configurable dropdown/custom field settings.
 */
(function () {
    const STORAGE_KEY = "pm_app_settings_v2";
    const EVENT_NAME = "pm:settings-changed";

    const THEMES = {
        sky: {
            name: "Pastel Sky",
            vars: {
                "--bg-main": "#eef5ff",
                "--bg-sidebar": "#dfeafc",
                "--bg-card": "#ffffff",
                "--text-main": "#14213d",
                "--text-dim": "#5f6f89",
                "--border": "#c6d8f2",
                "--accent-blue": "#7eaef8",
                "--accent-dark": "#5f8fd9",
                "--accent-hover": "#4c7fca",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(126, 174, 248, 0.18)",
                "--accent-text-soft": "#315a97",
                "--accent-blue-rgb": "126, 174, 248",
                "--nav-active-bg": "rgba(126, 174, 248, 0.20)",
                "--nav-hover-bg": "rgba(126, 174, 248, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#14213d",
                "--input-placeholder": "#6f85a9"
            }
        },
        mint: {
            name: "Pastel Mint",
            vars: {
                "--bg-main": "#eefbf7",
                "--bg-sidebar": "#ddf4eb",
                "--bg-card": "#ffffff",
                "--text-main": "#12332a",
                "--text-dim": "#5f7d74",
                "--border": "#c6e6dc",
                "--accent-blue": "#7fcfb5",
                "--accent-dark": "#57aa8f",
                "--accent-hover": "#43967d",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(127, 207, 181, 0.20)",
                "--accent-text-soft": "#2a6b59",
                "--accent-blue-rgb": "127, 207, 181",
                "--nav-active-bg": "rgba(127, 207, 181, 0.20)",
                "--nav-hover-bg": "rgba(127, 207, 181, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#12332a",
                "--input-placeholder": "#6d8b81"
            }
        },
        peach: {
            name: "Pastel Peach",
            vars: {
                "--bg-main": "#fff5f0",
                "--bg-sidebar": "#fde6db",
                "--bg-card": "#ffffff",
                "--text-main": "#43281d",
                "--text-dim": "#8a6a5b",
                "--border": "#f0d1c3",
                "--accent-blue": "#f2b094",
                "--accent-dark": "#d98a67",
                "--accent-hover": "#c77754",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(242, 176, 148, 0.22)",
                "--accent-text-soft": "#91553b",
                "--accent-blue-rgb": "242, 176, 148",
                "--nav-active-bg": "rgba(242, 176, 148, 0.22)",
                "--nav-hover-bg": "rgba(242, 176, 148, 0.13)",
                "--input-bg": "#ffffff",
                "--input-text": "#43281d",
                "--input-placeholder": "#967260"
            }
        },
        lilac: {
            name: "Pastel Lilac",
            vars: {
                "--bg-main": "#f7f2ff",
                "--bg-sidebar": "#ece4fb",
                "--bg-card": "#ffffff",
                "--text-main": "#2c1f4f",
                "--text-dim": "#72648d",
                "--border": "#ddd0f6",
                "--accent-blue": "#b8a0f8",
                "--accent-dark": "#8e74dc",
                "--accent-hover": "#7a60c8",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(184, 160, 248, 0.20)",
                "--accent-text-soft": "#6448a8",
                "--accent-blue-rgb": "184, 160, 248",
                "--nav-active-bg": "rgba(184, 160, 248, 0.22)",
                "--nav-hover-bg": "rgba(184, 160, 248, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#2c1f4f",
                "--input-placeholder": "#81729c"
            }
        },
        rose: {
            name: "Pastel Rose",
            vars: {
                "--bg-main": "#fff2f7",
                "--bg-sidebar": "#fce3ec",
                "--bg-card": "#ffffff",
                "--text-main": "#4c1f31",
                "--text-dim": "#8a6676",
                "--border": "#f1d0dd",
                "--accent-blue": "#ec9fbb",
                "--accent-dark": "#cd6f95",
                "--accent-hover": "#b95980",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(236, 159, 187, 0.20)",
                "--accent-text-soft": "#9b4567",
                "--accent-blue-rgb": "236, 159, 187",
                "--nav-active-bg": "rgba(236, 159, 187, 0.22)",
                "--nav-hover-bg": "rgba(236, 159, 187, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#4c1f31",
                "--input-placeholder": "#926f7d"
            }
        },

        lavender: {
            name: "Pastel Lavender",
            vars: {
                "--bg-main": "#f8f3ff",
                "--bg-sidebar": "#ede4fb",
                "--bg-card": "#ffffff",
                "--text-main": "#2f2148",
                "--text-dim": "#77688f",
                "--border": "#ded2f4",
                "--accent-blue": "#c5a8f4",
                "--accent-dark": "#a37ddc",
                "--accent-hover": "#8f68c8",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(197, 168, 244, 0.22)",
                "--accent-text-soft": "#6d4ea7",
                "--accent-blue-rgb": "197, 168, 244",
                "--nav-active-bg": "rgba(197, 168, 244, 0.22)",
                "--nav-hover-bg": "rgba(197, 168, 244, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#2f2148",
                "--input-placeholder": "#8779a0"
            }
        },
        lemon: {
            name: "Pastel Lemon",
            vars: {
                "--bg-main": "#fffdf1",
                "--bg-sidebar": "#f9f2d9",
                "--bg-card": "#ffffff",
                "--text-main": "#433b17",
                "--text-dim": "#85784b",
                "--border": "#ece2b9",
                "--accent-blue": "#efd97a",
                "--accent-dark": "#c8b04f",
                "--accent-hover": "#b39837",
                "--text-on-accent": "#3a3111",
                "--accent-soft": "rgba(239, 217, 122, 0.24)",
                "--accent-text-soft": "#877122",
                "--accent-blue-rgb": "239, 217, 122",
                "--nav-active-bg": "rgba(239, 217, 122, 0.24)",
                "--nav-hover-bg": "rgba(239, 217, 122, 0.14)",
                "--input-bg": "#ffffff",
                "--input-text": "#433b17",
                "--input-placeholder": "#9a8d5c"
            }
        },
        coral: {
            name: "Pastel Coral",
            vars: {
                "--bg-main": "#fff4f1",
                "--bg-sidebar": "#fde4de",
                "--bg-card": "#ffffff",
                "--text-main": "#4a241d",
                "--text-dim": "#90665c",
                "--border": "#f2d0c6",
                "--accent-blue": "#f3a48f",
                "--accent-dark": "#d77a63",
                "--accent-hover": "#c66850",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(243, 164, 143, 0.22)",
                "--accent-text-soft": "#9a503d",
                "--accent-blue-rgb": "243, 164, 143",
                "--nav-active-bg": "rgba(243, 164, 143, 0.22)",
                "--nav-hover-bg": "rgba(243, 164, 143, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#4a241d",
                "--input-placeholder": "#9a7369"
            }
        },
        sage: {
            name: "Pastel Sage",
            vars: {
                "--bg-main": "#f3fbf3",
                "--bg-sidebar": "#e2f1e2",
                "--bg-card": "#ffffff",
                "--text-main": "#1f3724",
                "--text-dim": "#667b69",
                "--border": "#cfe2d1",
                "--accent-blue": "#a8d5b2",
                "--accent-dark": "#77ad85",
                "--accent-hover": "#63976f",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(168, 213, 178, 0.22)",
                "--accent-text-soft": "#477356",
                "--accent-blue-rgb": "168, 213, 178",
                "--nav-active-bg": "rgba(168, 213, 178, 0.22)",
                "--nav-hover-bg": "rgba(168, 213, 178, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#1f3724",
                "--input-placeholder": "#718776"
            }
        },
        aqua: {
            name: "Pastel Aqua",
            vars: {
                "--bg-main": "#f0fcff",
                "--bg-sidebar": "#ddf3f7",
                "--bg-card": "#ffffff",
                "--text-main": "#17353f",
                "--text-dim": "#627d86",
                "--border": "#c8e5eb",
                "--accent-blue": "#8ed8e8",
                "--accent-dark": "#5fb2c4",
                "--accent-hover": "#479daf",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(142, 216, 232, 0.22)",
                "--accent-text-soft": "#31798a",
                "--accent-blue-rgb": "142, 216, 232",
                "--nav-active-bg": "rgba(142, 216, 232, 0.22)",
                "--nav-hover-bg": "rgba(142, 216, 232, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#17353f",
                "--input-placeholder": "#738f98"
            }
        },
        periwinkle: {
            name: "Pastel Periwinkle",
            vars: {
                "--bg-main": "#f3f6ff",
                "--bg-sidebar": "#e1e7fb",
                "--bg-card": "#ffffff",
                "--text-main": "#212a49",
                "--text-dim": "#6b7491",
                "--border": "#cfd7f2",
                "--accent-blue": "#a9b9f8",
                "--accent-dark": "#7d90de",
                "--accent-hover": "#687bc9",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(169, 185, 248, 0.22)",
                "--accent-text-soft": "#5064ab",
                "--accent-blue-rgb": "169, 185, 248",
                "--nav-active-bg": "rgba(169, 185, 248, 0.22)",
                "--nav-hover-bg": "rgba(169, 185, 248, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#212a49",
                "--input-placeholder": "#7983a1"
            }
        },
        mocha: {
            name: "Pastel Mocha",
            vars: {
                "--bg-main": "#fbf5f1",
                "--bg-sidebar": "#efe1d7",
                "--bg-card": "#ffffff",
                "--text-main": "#3a2a23",
                "--text-dim": "#7f6a61",
                "--border": "#dfc9bc",
                "--accent-blue": "#d9b8a0",
                "--accent-dark": "#b48d73",
                "--accent-hover": "#9e775d",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(217, 184, 160, 0.22)",
                "--accent-text-soft": "#7a5946",
                "--accent-blue-rgb": "217, 184, 160",
                "--nav-active-bg": "rgba(217, 184, 160, 0.22)",
                "--nav-hover-bg": "rgba(217, 184, 160, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#3a2a23",
                "--input-placeholder": "#8d776d"
            }
        },
        blush: {
            name: "Pastel Blush",
            vars: {
                "--bg-main": "#fff5f8",
                "--bg-sidebar": "#fbe3ea",
                "--bg-card": "#ffffff",
                "--text-main": "#4b2330",
                "--text-dim": "#8b6973",
                "--border": "#f0d1db",
                "--accent-blue": "#f0b6c8",
                "--accent-dark": "#ce88a1",
                "--accent-hover": "#ba728d",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(240, 182, 200, 0.22)",
                "--accent-text-soft": "#9b5671",
                "--accent-blue-rgb": "240, 182, 200",
                "--nav-active-bg": "rgba(240, 182, 200, 0.22)",
                "--nav-hover-bg": "rgba(240, 182, 200, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#4b2330",
                "--input-placeholder": "#96727c"
            }
        },
        steel: {
            name: "Pastel Steel",
            vars: {
                "--bg-main": "#f3f7fb",
                "--bg-sidebar": "#e1e8f0",
                "--bg-card": "#ffffff",
                "--text-main": "#203142",
                "--text-dim": "#697c8f",
                "--border": "#cfdae6",
                "--accent-blue": "#a8bfd8",
                "--accent-dark": "#7894b3",
                "--accent-hover": "#627f9f",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(168, 191, 216, 0.22)",
                "--accent-text-soft": "#4c6784",
                "--accent-blue-rgb": "168, 191, 216",
                "--nav-active-bg": "rgba(168, 191, 216, 0.22)",
                "--nav-hover-bg": "rgba(168, 191, 216, 0.12)",
                "--input-bg": "#ffffff",
                "--input-text": "#203142",
                "--input-placeholder": "#75879b"
            }
        },
        dark: {
            name: "Dark Mode",
            vars: {
                "--bg-main": "#0d1117",
                "--bg-sidebar": "#161b22",
                "--bg-card": "#1c2128",
                "--text-main": "#e6edf3",
                "--text-dim": "#8b949e",
                "--border": "#30363d",
                "--accent-blue": "#58a6ff",
                "--accent-dark": "#1f6feb",
                "--accent-hover": "#1158c7",
                "--text-on-accent": "#ffffff",
                "--accent-soft": "rgba(88, 166, 255, 0.16)",
                "--accent-text-soft": "#9cc7ff",
                "--accent-blue-rgb": "88, 166, 255",
                "--nav-active-bg": "#21262d",
                "--nav-hover-bg": "rgba(88, 166, 255, 0.10)",
                "--input-bg": "#11161c",
                "--input-text": "#e6edf3",
                "--input-placeholder": "#8b949e"
            }
        }
    };

    const GROUP_DEFS = [
        { key: "projectPriority", label: "Project Priority", selector: "#project-priority-input" },
        { key: "projectOrderType", label: "Project Order Type", selector: "#project-order-type-input" },
        { key: "projectOrderStatus", label: "Project Status", selector: "#project-order-status-input" },
        { key: "salesOrderPrebill", label: "Sales Order Pre-bill", selector: "#sales-order-prebill-input" },
        { key: "salesOrderStatus", label: "Sales Order Status", selector: "#sales-order-status-input" },
        { key: "purchaseOrderType", label: "Purchase Order Type", selector: "#purchase-order-po-type-input" },
        { key: "purchaseOrderStorage", label: "Purchase Order Storage", selector: "#purchase-order-storage-input" },
        { key: "purchaseOrderStatus", label: "Purchase Order Status", selector: "#purchase-order-po-status-input" },
        { key: "purchaseOrderShipmentNotification", label: "Shipment Notification", selector: "#purchase-order-shipment-notification-input" }
    ];

    const CUSTOM_SCOPES = [
        { key: "project", label: "Project Details", containerId: "settings-project-fields" },
        { key: "salesOrder", label: "Sales Order Details", containerId: "settings-sales-order-fields" },
        { key: "purchaseOrder", label: "Purchase Order Details", containerId: "settings-purchase-order-fields" }
    ];

    const FIELD_TYPES = [
        { value: "text", label: "Text" },
        { value: "textarea", label: "Textarea" },
        { value: "number", label: "Number" },
        { value: "date", label: "Date" },
        { value: "select", label: "Dropdown" }
    ];

    const FIELD_LABEL_DEFS = {
        project: [
            { key: "projectId", defaultLabel: "Project ID", selector: 'label[for="project-id-input"]' },
            { key: "opportunityName", defaultLabel: "Opportunity Name", selector: 'label[for="project-opportunity-name-input"]' },
            { key: "priority", defaultLabel: "Priority", selector: 'label[for="project-priority-input"]' },
            { key: "orderType", defaultLabel: "Order Type", selector: 'label[for="project-order-type-input"]' },
            { key: "orderDate", defaultLabel: "Order Date", selector: 'label[for="project-order-date-input"]' },
            { key: "orderStatus", defaultLabel: "Order Status", selector: 'label[for="project-order-status-input"]' }
        ],
        salesOrder: [
            { key: "soNumber", defaultLabel: "SO Number", selector: 'label[for="sales-order-number-input"]' },
            { key: "prebill", defaultLabel: "Pre-bill", selector: 'label[for="sales-order-prebill-input"]' },
            { key: "orderStatus", defaultLabel: "Order Status", selector: 'label[for="sales-order-status-input"]' },
            { key: "salesPerson", defaultLabel: "Sales Person", selector: 'label[for="sales-order-sales-person-input"]' },
            { key: "psaName", defaultLabel: "PSA Name", selector: 'label[for="sales-order-psa-name-input"]' },
            { key: "ebsShipDate", defaultLabel: "EBS Ship Date", selector: 'label[for="sales-order-ebs-ship-date-input"]' },
            { key: "inHandsDate", defaultLabel: "In Hands Date", selector: 'label[for="sales-order-in-hands-date-input"]' },
            { key: "sla", defaultLabel: "SLA", selector: 'label[for="sales-order-sla-display"]' },
            { key: "desiredFreightMargin", defaultLabel: "Desired Freight Margin", selector: 'label[for="sales-order-desired-freight-margin-input"]' },
            { key: "invoiceDate", defaultLabel: "Invoice Date", selector: 'label[for="sales-order-invoice-date-input"]' },
            { key: "invoiceNumber", defaultLabel: "Invoice Number", selector: 'label[for="sales-order-invoice-number-input"]' },
            { key: "clientName", defaultLabel: "Client Name", selector: 'label[for="sales-order-client-name-input"]' },
            { key: "clientAccount", defaultLabel: "Client Account", selector: 'label[for="sales-order-client-account-input"]' },
            { key: "clientEmail", defaultLabel: "Client Email", selector: 'label[for="sales-order-client-email-input"]' },
            { key: "clientPo", defaultLabel: "Client PO", selector: 'label[for="sales-order-client-po-input"]' },
            { key: "mppo", defaultLabel: "MPPO", selector: 'label[for="sales-order-mppo-input"]' },
            { key: "ebsSubTotal", defaultLabel: "EBS SubTotal", selector: 'label[for="sales-order-ebs-subtotal-input"]' },
            { key: "freightCharge", defaultLabel: "Freight Charge", selector: 'label[for="sales-order-freight-charge-input"]' },
            { key: "otherRevenue", defaultLabel: "Other Revenue", selector: 'label[for="sales-order-other-revenue-input"]' },
            { key: "totalRevenue", defaultLabel: "Total Revenue", selector: 'label[for="sales-order-total-revenue-display"]' }
        ],
        purchaseOrder: [
            { key: "vendorPO", defaultLabel: "Vendor PO", selector: 'label[for="purchase-order-vendor-po-input"]' },
            { key: "vendorName", defaultLabel: "Vendor Name", selector: 'label[for="purchase-order-vendor-name-input"]' },
            { key: "itemDescriptions", defaultLabel: "Item Descriptions", selector: 'label[for="purchase-order-item-descriptions-input"]' },
            { key: "poType", defaultLabel: "PO Type", selector: 'label[for="purchase-order-po-type-input"]' },
            { key: "storage", defaultLabel: "Storage", selector: 'label[for="purchase-order-storage-input"]' },
            { key: "shipDate", defaultLabel: "Ship Date", selector: 'label[for="purchase-order-ship-date-input"]' },
            { key: "inHandsDate", defaultLabel: "In Hands Date", selector: 'label[for="purchase-order-in-hands-date-input"]' },
            { key: "poStatus", defaultLabel: "PO Status", selector: 'label[for="purchase-order-po-status-input"]' },
            { key: "shipmentStatus", defaultLabel: "Shipment Status", selector: 'label[for="purchase-order-shipment-status-input"]' },
            { key: "shipmentNotification", defaultLabel: "Shipment Notification", selector: 'label[for="purchase-order-shipment-notification-input"]' },
            { key: "shippingMethod", defaultLabel: "Shipping Method", selector: 'label[for="purchase-order-shipping-method-input"]' },
            { key: "shipToAddress", defaultLabel: "Ship To Address", selector: 'label[for="purchase-order-ship-to-address-input"]' },
            { key: "trackingNumbers", defaultLabel: "Tracking Numbers", selector: 'label[for="purchase-order-tracking-numbers-input"]' },
            { key: "vendorPOCost", defaultLabel: "Vendor PO Cost", selector: 'label[for="purchase-order-vendor-po-cost-input"]' },
            { key: "freightEstimate", defaultLabel: "Freight Estimate", selector: 'label[for="purchase-order-freight-estimate-input"]' },
            { key: "freightMarkedUp", defaultLabel: "Freight Marked Up", selector: 'label[for="purchase-order-freight-marked-up-input"]' },
            { key: "royalty", defaultLabel: "Royalty", selector: 'label[for="purchase-order-royalty-input"]' },
            { key: "rebate", defaultLabel: "Rebate", selector: 'label[for="purchase-order-rebate-input"]' },
            { key: "artCharge", defaultLabel: "Art Charge", selector: 'label[for="purchase-order-art-charge-input"]' },
            { key: "vasCharge", defaultLabel: "VAS Charge", selector: 'label[for="purchase-order-vas-charge-input"]' },
            { key: "otherCharge", defaultLabel: "Other Charge", selector: 'label[for="purchase-order-other-charge-input"]' }
        ]
    };

    const RESULT_FIELD_OPTIONS = [
        { key: "effectiveFreightCharge", label: "Effective Freight Charge" },
        { key: "reportRevenue", label: "Report Revenue" },
        { key: "grossMargin", label: "Gross Margin" },
        { key: "grossMarginWithFreight", label: "Gross Margin With Freight" },
        { key: "revenueMinusFreight", label: "Revenue Minus Freight" },
        { key: "cogsMinusFreightEstimate", label: "COGS Minus Freight Estimate" },
        { key: "gmPreFreightNumerator", label: "GM Pre-Freight Numerator" },
        { key: "grossMarginPreFreight", label: "Gross Margin Pre-Freight" },
        { key: "marginDifference", label: "Margin Difference" }
    ];

    const DEFAULT_CALCULATION_RULES = [
        { id: "calc-1", result: "effectiveFreightCharge", a: "salesOrder.freightCharge", op1: "", b: "", op2: "", c: "", conditionField: "salesOrder.freightCharge", conditionOperator: "!=", conditionValue: "0", elseValue: "purchaseTotals.freightEstimateMarkedUp", active: true },
        { id: "calc-2", result: "reportRevenue", a: "salesOrder.ebsSubTotal", op1: "+", b: "result.effectiveFreightCharge", op2: "+", c: "salesOrder.otherRevenue", conditionField: "", conditionOperator: "", conditionValue: "", elseValue: "", active: true },
        { id: "calc-3", result: "grossMargin", a: "result.reportRevenue", op1: "-", b: "purchaseTotals.totalCOGS", op2: "", c: "", conditionField: "", conditionOperator: "", conditionValue: "", elseValue: "", active: true },
        { id: "calc-4", result: "grossMarginWithFreight", a: "result.grossMargin", op1: "/", b: "result.reportRevenue", op2: "", c: "", conditionField: "result.reportRevenue", conditionOperator: "!=", conditionValue: "0", elseValue: "number:0", active: true },
        { id: "calc-5", result: "revenueMinusFreight", a: "result.reportRevenue", op1: "-", b: "result.effectiveFreightCharge", op2: "", c: "", conditionField: "", conditionOperator: "", conditionValue: "", elseValue: "", active: true },
        { id: "calc-6", result: "cogsMinusFreightEstimate", a: "purchaseTotals.totalCOGS", op1: "-", b: "purchaseTotals.totalFreightEstimate", op2: "", c: "", conditionField: "", conditionOperator: "", conditionValue: "", elseValue: "", active: true },
        { id: "calc-7", result: "gmPreFreightNumerator", a: "result.revenueMinusFreight", op1: "-", b: "result.cogsMinusFreightEstimate", op2: "", c: "", conditionField: "", conditionOperator: "", conditionValue: "", elseValue: "", active: true },
        { id: "calc-8", result: "grossMarginPreFreight", a: "result.gmPreFreightNumerator", op1: "/", b: "result.revenueMinusFreight", op2: "", c: "", conditionField: "result.revenueMinusFreight", conditionOperator: "!=", conditionValue: "0", elseValue: "number:0", active: true },
        { id: "calc-9", result: "marginDifference", a: "result.grossMarginWithFreight", op1: "-", b: "result.grossMarginPreFreight", op2: "", c: "", conditionField: "", conditionOperator: "", conditionValue: "", elseValue: "", active: true }
    ];

    const DEFAULT_CALCULATIONS = {
        trendTopAccountsLimit: 5,
        rules: DEFAULT_CALCULATION_RULES
    };

    const CALCULATION_OPERATORS = ["", "+", "-", "*", "/"];
    const CONDITION_OPERATORS = ["", "==", "!=", ">", ">=", "<", "<="];
    let workingSettings = null;
    let settingsEditorUi = {
        project: { expanded: true, addOpen: false, draft: null },
        salesOrder: { expanded: false, addOpen: false, draft: null },
        purchaseOrder: { expanded: false, addOpen: false, draft: null }
    };


    function uniqueOptions(list) {
        const seen = new Set();
        return (Array.isArray(list) ? list : [])
            .map(item => String(item ?? "").trim())
            .filter(Boolean)
            .filter(item => {
                const key = item.toLowerCase();
                if (seen.has(key)) return false;
                seen.add(key);
                return true;
            });
    }

    function normalizeFieldDefs(list) {
        const seen = new Set();
        return (Array.isArray(list) ? list : []).map((field, index) => ({
            id: String(field?.id || `${Date.now()}-${index}`).trim(),
            label: String(field?.label || "").trim(),
            type: ["text", "textarea", "number", "date", "select"].includes(field?.type) ? field.type : "text",
            options: uniqueOptions(field?.options || [])
        })).filter(field => {
            if (!field.label) return false;
            const key = field.label.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
    }

    function createEmptyCalculationRule() {
        return {
            id: `calc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            result: "reportRevenue",
            a: "salesOrder.ebsSubTotal",
            op1: "+",
            b: "result.effectiveFreightCharge",
            op2: "",
            c: "",
            conditionField: "",
            conditionOperator: "",
            conditionValue: "",
            elseValue: "",
            active: true
        };
    }

    function normalizeCalculationRules(list) {
        return (Array.isArray(list) ? list : []).map((rule, index) => ({
            id: String(rule?.id || `calc-${Date.now()}-${index}`),
            result: String(rule?.result || "reportRevenue"),
            a: String(rule?.a || "salesOrder.ebsSubTotal"),
            op1: CALCULATION_OPERATORS.includes(rule?.op1) ? rule.op1 : "+",
            b: String(rule?.b || "result.effectiveFreightCharge"),
            op2: CALCULATION_OPERATORS.includes(rule?.op2) ? rule.op2 : "",
            c: String(rule?.c || ""),
            conditionField: String(rule?.conditionField || ""),
            conditionOperator: CONDITION_OPERATORS.includes(rule?.conditionOperator) ? rule.conditionOperator : "",
            conditionValue: String(rule?.conditionValue ?? ""),
            elseValue: String(rule?.elseValue || ""),
            active: rule?.active !== false
        })).filter(rule => rule.result);
    }

    function getCalculationFieldCatalog(settings = workingSettings || getSettings()) {
        const catalog = [
            { value: "number:0", label: "Number: 0" },
            { value: "number:1", label: "Number: 1" },
            { value: "project.orderDate", label: "Project • Order Date" },
            { value: "project.orderStatus", label: "Project • Order Status" },
            { value: "project.orderType", label: "Project • Order Type" },
            { value: "salesOrder.ebsSubTotal", label: "Sales Order • EBS SubTotal" },
            { value: "salesOrder.freightCharge", label: "Sales Order • Freight Charge" },
            { value: "salesOrder.otherRevenue", label: "Sales Order • Other Revenue" },
            { value: "salesOrder.desiredFreightMargin", label: "Sales Order • Desired Freight Margin" },
            { value: "salesOrder.orderStatus", label: "Sales Order • Order Status" },
            { value: "salesOrder.clientAccount", label: "Sales Order • Client Account" },
            { value: "purchaseTotals.totalCOGS", label: "Purchase Order Totals • Total COGS" },
            { value: "purchaseTotals.totalFreightEstimate", label: "Purchase Order Totals • Freight Estimate" },
            { value: "purchaseTotals.freightEstimateMarkedUp", label: "Purchase Order Totals • Freight Estimate × Desired Margin" },
            { value: "purchaseTotals.totalRevenue", label: "Purchase Order Totals • Native Total Revenue" }
        ];
        RESULT_FIELD_OPTIONS.forEach(item => catalog.push({ value: `result.${item.key}`, label: `Result • ${item.label}` }));
        [
            { scope: 'project', title: 'Project' },
            { scope: 'salesOrder', title: 'Sales Order' },
            { scope: 'purchaseOrder', title: 'Purchase Order' }
        ].forEach(group => {
            const labels = settings?.fieldLabels?.[group.scope] || {};
            Object.entries(labels).forEach(([key, label]) => {
                catalog.push({ value: `${group.scope}.${key}`, label: `${group.title} • ${label || key}` });
            });
            const customFields = settings?.customFields?.[group.scope] || [];
            customFields.forEach(field => {
                catalog.push({ value: `${group.scope}.custom.${field.id}`, label: `${group.title} • ${field.label}` });
            });
        });
        const seen = new Set();
        return catalog.filter(item => {
            if (!item.value) return false;
            if (seen.has(item.value)) return false;
            seen.add(item.value);
            return true;
        });
    }

    function getCalculationFieldLabel(value, settings = workingSettings || getSettings()) {
        return getCalculationFieldCatalog(settings).find(item => item.value === value)?.label || value || '—';
    }

    function buildRulePreview(rule) {
        const base = [getCalculationFieldLabel(rule.a), rule.op1 || '', getCalculationFieldLabel(rule.b), rule.op2 || '', getCalculationFieldLabel(rule.c)]
            .filter(Boolean)
            .join(' ')
            .replace(/\s+/g, ' ')
            .trim();
        if (rule.conditionField && rule.conditionOperator) {
            const elseLabel = rule.elseValue ? getCalculationFieldLabel(rule.elseValue) : '0';
            return `if ${getCalculationFieldLabel(rule.conditionField)} ${rule.conditionOperator} ${rule.conditionValue || '—'} then ${base || '0'} else ${elseLabel}`;
        }
        return base || '0';
    }

    function readDefaultsFromDom() {
        const groups = {};
        GROUP_DEFS.forEach(group => {
            const select = document.querySelector(group.selector);
            const options = select ? Array.from(select.options).map(opt => opt.value || opt.textContent || "") : [];
            groups[group.key] = uniqueOptions(options);
        });
        const fieldLabels = {};
        Object.entries(FIELD_LABEL_DEFS).forEach(([scope, defs]) => {
            fieldLabels[scope] = defs.reduce((acc, def) => {
                const labelEl = def.selector ? document.querySelector(def.selector) : null;
                acc[def.key] = String(labelEl?.textContent || def.defaultLabel || "").trim() || def.defaultLabel;
                return acc;
            }, {});
        });
        return {
            theme: "sky",
            groups,
            customFields: {
                project: [],
                salesOrder: [],
                purchaseOrder: []
            },
            fieldLabels,
            calculations: {
                trendTopAccountsLimit: DEFAULT_CALCULATIONS.trendTopAccountsLimit,
                rules: normalizeCalculationRules(DEFAULT_CALCULATION_RULES)
            }
        };
    }

    function getStoredSettings() {
        try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || null; }
        catch { return null; }
    }

    function mergeSettings(base, stored) {
        const merged = {
            theme: base.theme,
            groups: { ...base.groups },
            customFields: {
                project: normalizeFieldDefs(base.customFields?.project),
                salesOrder: normalizeFieldDefs(base.customFields?.salesOrder),
                purchaseOrder: normalizeFieldDefs(base.customFields?.purchaseOrder)
            },
            fieldLabels: {
                project: { ...(base.fieldLabels?.project || {}) },
                salesOrder: { ...(base.fieldLabels?.salesOrder || {}) },
                purchaseOrder: { ...(base.fieldLabels?.purchaseOrder || {}) }
            },
            calculations: { ...DEFAULT_CALCULATIONS, ...(base.calculations || {}) }
        };
        if (stored?.theme && THEMES[stored.theme]) merged.theme = stored.theme;
        GROUP_DEFS.forEach(group => {
            merged.groups[group.key] = uniqueOptions(stored?.groups?.[group.key] || base.groups[group.key] || []);
        });
        CUSTOM_SCOPES.forEach(scope => {
            merged.customFields[scope.key] = normalizeFieldDefs(stored?.customFields?.[scope.key] || base.customFields?.[scope.key] || []);
        });
        Object.entries(FIELD_LABEL_DEFS).forEach(([scope, defs]) => {
            const storedScope = stored?.fieldLabels?.[scope] || {};
            const baseScope = base.fieldLabels?.[scope] || {};
            merged.fieldLabels[scope] = defs.reduce((acc, def) => {
                const value = String(storedScope[def.key] || baseScope[def.key] || def.defaultLabel || "").trim();
                acc[def.key] = value || def.defaultLabel;
                return acc;
            }, {});
        });
        merged.calculations = {
            trendTopAccountsLimit: Math.max(1, Math.round(Number(stored?.calculations?.trendTopAccountsLimit || base.calculations?.trendTopAccountsLimit || DEFAULT_CALCULATIONS.trendTopAccountsLimit) || 5)),
            rules: normalizeCalculationRules(stored?.calculations?.rules || base.calculations?.rules || DEFAULT_CALCULATION_RULES)
        };
        return merged;
    }

    function getSettings() {
        return mergeSettings(readDefaultsFromDom(), getStoredSettings());
    }

    function saveSettings(settings) {
        const normalized = mergeSettings(readDefaultsFromDom(), settings);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        document.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: normalized }));
        return normalized;
    }

    function applyTheme(themeKey) {
        const theme = THEMES[themeKey] || THEMES.sky;
        const root = document.documentElement;
        Object.entries(theme.vars).forEach(([name, value]) => root.style.setProperty(name, value));
        document.body.setAttribute("data-theme-accent", themeKey);
    }

    function fillSelect(select, options, preserveValue) {
        if (!select) return;
        const values = uniqueOptions(options);
        if (preserveValue && !values.includes(preserveValue)) values.push(preserveValue);
        select.innerHTML = values.map(item => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`).join("");
        if (preserveValue) select.value = preserveValue;
    }

    function applyOptionGroups(settings) {
        GROUP_DEFS.forEach(group => {
            document.querySelectorAll(group.selector).forEach(select => {
                fillSelect(select, settings.groups[group.key], select.value);
            });
        });
    }

    function ensureSelectValue(groupKey, value) {
        if (!value) return;
        const settings = getSettings();
        const group = GROUP_DEFS.find(item => item.key === groupKey);
        if (!group) return;
        const options = uniqueOptions([...(settings.groups[groupKey] || []), value]);
        document.querySelectorAll(group.selector).forEach(select => fillSelect(select, options, value));
    }

    function getCustomFieldDefs(scope) {
        return normalizeFieldDefs(getSettings().customFields?.[scope] || []);
    }

    function customDetailsToMap(value) {
        if (Array.isArray(value)) {
            return value.reduce((acc, item) => {
                const key = String(item?.fieldId || item?.label || "").trim();
                if (key) acc[key] = item?.value ?? "";
                return acc;
            }, {});
        }
        if (value && typeof value === "object") return { ...value };
        return {};
    }

    function mapToCustomDetails(defs, values) {
        const valueMap = customDetailsToMap(values);
        return defs.map(def => ({
            fieldId: def.id,
            label: def.label,
            type: def.type,
            value: valueMap[def.id] ?? valueMap[def.label] ?? ""
        }));
    }

    function getFieldLabel(scope, key) {
        const settings = getSettings();
        return settings?.fieldLabels?.[scope]?.[key]
            || FIELD_LABEL_DEFS?.[scope]?.find(item => item.key === key)?.defaultLabel
            || key;
    }

    function applyFieldLabels(settings) {
        Object.entries(FIELD_LABEL_DEFS).forEach(([scope, defs]) => {
            defs.forEach(def => {
                const label = settings?.fieldLabels?.[scope]?.[def.key] || def.defaultLabel;
                if (!def.selector) return;
                document.querySelectorAll(def.selector).forEach(el => {
                    el.textContent = label;
                });
            });
        });
        document.dispatchEvent(new CustomEvent("pm:field-labels-changed", { detail: settings }));
    }

    function renderCustomFields(scope, containerOrSelector, values) {
        const defs = getCustomFieldDefs(scope);
        const container = typeof containerOrSelector === "string" ? document.querySelector(containerOrSelector) : containerOrSelector;
        if (!container) return;
        if (!defs.length) {
            container.innerHTML = "";
            container.classList.add("hidden");
            return;
        }
        container.classList.remove("hidden");
        const valueMap = customDetailsToMap(values);
        container.innerHTML = `
            <div class="project-modal-section custom-details-section">
                <div class="settings-section-head">
                    <div>
                        <h4>Custom Details</h4>
                        <p>Fields managed from Settings.</p>
                    </div>
                </div>
                <div class="form-grid two-col">
                    ${defs.map(def => renderCustomFieldInput(def, valueMap[def.id] ?? valueMap[def.label] ?? "")).join("")}
                </div>
            </div>
        `;
    }

    function renderCustomFieldInput(def, value) {
        const escapedLabel = escapeHtml(def.label);
        const inputId = `custom-${escapeHtml(def.id)}`;
        if (def.type === "textarea") {
            return `<div class="form-group"><label for="${inputId}">${escapedLabel}</label><textarea id="${inputId}" data-custom-field-id="${escapeHtml(def.id)}" rows="3">${escapeHtml(value)}</textarea></div>`;
        }
        if (def.type === "select") {
            const options = uniqueOptions(def.options || []);
            const current = String(value ?? "");
            const finalOptions = current && !options.includes(current) ? [...options, current] : options;
            return `<div class="form-group"><label for="${inputId}">${escapedLabel}</label><select id="${inputId}" data-custom-field-id="${escapeHtml(def.id)}">${finalOptions.map(option => `<option value="${escapeHtml(option)}" ${option === current ? "selected" : ""}>${escapeHtml(option)}</option>`).join("")}</select></div>`;
        }
        return `<div class="form-group"><label for="${inputId}">${escapedLabel}</label><input id="${inputId}" type="${def.type === "number" ? "number" : def.type === "date" ? "date" : "text"}" data-custom-field-id="${escapeHtml(def.id)}" value="${escapeHtml(value)}"></div>`;
    }

    function collectCustomFieldValues(scope, containerOrSelector) {
        const defs = getCustomFieldDefs(scope);
        const container = typeof containerOrSelector === "string" ? document.querySelector(containerOrSelector) : containerOrSelector;
        if (!container || !defs.length) return [];
        return defs.map(def => {
            const input = container.querySelector(`[data-custom-field-id="${cssEscape(def.id)}"]`);
            return {
                fieldId: def.id,
                label: def.label,
                type: def.type,
                value: input ? input.value : ""
            };
        });
    }

    function cssEscape(value) {
        return String(value).replace(/(["\\\]])/g, "\\$1");
    }

    function escapeHtml(value) {
        return String(value ?? "")
            .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
    }

    function clone(value) { return JSON.parse(JSON.stringify(value)); }

    function getEditorUi(scopeKey) {
        if (!settingsEditorUi[scopeKey]) settingsEditorUi[scopeKey] = { expanded: false, addOpen: false, draft: null };
        return settingsEditorUi[scopeKey];
    }

    function ensureFieldDraft(scopeKey) {
        const ui = getEditorUi(scopeKey);
        if (!ui.draft) ui.draft = { label: "", type: "text", options: "" };
        return ui.draft;
    }

    function renderScopeHeader(scopeKey, label, count) {
        const ui = getEditorUi(scopeKey);
        return `
            <button type="button" class="settings-scope-toggle ${ui.expanded ? "expanded" : ""}" data-scope-toggle="${escapeHtml(scopeKey)}" aria-expanded="${ui.expanded ? "true" : "false"}">
                <span class="settings-scope-toggle-main">
                    <span class="settings-scope-toggle-title">${escapeHtml(label)}</span>
                    <span class="settings-scope-toggle-meta">${count} custom ${count === 1 ? "field" : "fields"}</span>
                </span>
                <span class="settings-scope-toggle-icon">▾</span>
            </button>
        `;
    }

    function bindScopeToggles() {
        document.querySelectorAll('[data-scope-toggle]').forEach(btn => {
            btn.addEventListener('click', () => {
                const ui = getEditorUi(btn.dataset.scopeToggle);
                ui.expanded = !ui.expanded;
                renderCustomFieldEditors();
            });
        });
    }

    function renderThemePalette() {
        const shell = document.getElementById("settings-theme-palette");
        if (!shell || !workingSettings) return;
        shell.innerHTML = Object.entries(THEMES).map(([key, theme]) => `
            <button type="button" class="settings-theme-swatch ${workingSettings.theme === key ? "active" : ""}" data-theme-key="${escapeHtml(key)}">
                <span class="settings-theme-swatch-color" style="background:linear-gradient(135deg, ${theme.vars["--bg-sidebar"]}, ${theme.vars["--accent-blue"]});"></span>
                <span class="settings-theme-swatch-name">${escapeHtml(theme.name)}</span>
            </button>
        `).join("");
        shell.querySelectorAll(".settings-theme-swatch").forEach(btn => {
            btn.addEventListener("click", () => {
                workingSettings.theme = btn.dataset.themeKey;
                renderThemePalette();
            });
        });
    }

    function renderOptionGroups() {
        const shell = document.getElementById("settings-option-groups");
        if (!shell || !workingSettings) return;
        shell.innerHTML = GROUP_DEFS.map(group => {
            const items = uniqueOptions(workingSettings.groups[group.key] || []);
            return `
                <div class="settings-option-card" data-group-key="${escapeHtml(group.key)}">
                    <div class="settings-option-card-head"><div><h5>${escapeHtml(group.label)}</h5><p>Manage available options for this dropdown.</p></div></div>
                    <div class="settings-option-list">
                        ${items.map((item, index) => `
                            <div class="settings-option-row" data-index="${index}">
                                <button type="button" class="settings-move-btn" data-dir="up" title="Move up">↑</button>
                                <button type="button" class="settings-move-btn" data-dir="down" title="Move down">↓</button>
                                <input type="text" class="settings-option-input" value="${escapeHtml(item)}" placeholder="Option label">
                                <button type="button" class="settings-delete-btn" title="Remove option">✕</button>
                            </div>
                        `).join("") || `<div class="empty-text">No options yet.</div>`}
                    </div>
                    <div class="settings-option-add-row">
                        <input type="text" class="settings-new-option-input" placeholder="Add new option">
                        <button type="button" class="btn-outline settings-add-option-btn">Add</button>
                    </div>
                </div>
            `;
        }).join("");

        shell.querySelectorAll(".settings-option-card").forEach(card => {
            const key = card.dataset.groupKey;
            card.querySelectorAll(".settings-delete-btn").forEach((btn, index) => btn.addEventListener("click", () => {
                workingSettings.groups[key].splice(index, 1);
                workingSettings.groups[key] = uniqueOptions(workingSettings.groups[key]);
                renderOptionGroups();
            }));
            card.querySelectorAll(".settings-move-btn").forEach((btn, index) => btn.addEventListener("click", () => {
                const dir = btn.dataset.dir;
                const list = workingSettings.groups[key];
                const target = dir === "up" ? index - 1 : index + 1;
                if (!Array.isArray(list) || target < 0 || target >= list.length) return;
                [list[index], list[target]] = [list[target], list[index]];
                renderOptionGroups();
            }));
            card.querySelectorAll(".settings-option-input").forEach((input, index) => input.addEventListener("change", () => {
                workingSettings.groups[key][index] = input.value;
                workingSettings.groups[key] = uniqueOptions(workingSettings.groups[key]);
                renderOptionGroups();
            }));
            const addBtn = card.querySelector(".settings-add-option-btn");
            const addInput = card.querySelector(".settings-new-option-input");
            addBtn?.addEventListener("click", () => {
                const value = String(addInput?.value || "").trim();
                if (!value) return addInput?.focus();
                workingSettings.groups[key] = uniqueOptions([...(workingSettings.groups[key] || []), value]);
                renderOptionGroups();
            });
            addInput?.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); addBtn?.click(); } });
        });
    }

    function renderCustomFieldEditors() {
        if (!workingSettings) return;
        CUSTOM_SCOPES.forEach(scope => {
            const shell = document.getElementById(scope.containerId);
            if (!shell) return;
            const fields = normalizeFieldDefs(workingSettings.customFields[scope.key]);
            workingSettings.customFields[scope.key] = fields;
            const ui = getEditorUi(scope.key);
            const draft = ensureFieldDraft(scope.key);
            const defs = FIELD_LABEL_DEFS[scope.key] || [];
            const labels = workingSettings.fieldLabels?.[scope.key] || {};
            shell.innerHTML = `
                ${renderScopeHeader(scope.key, scope.label.replace(/ Details$/, ''), fields.length)}
                <div class="settings-scope-content ${ui.expanded ? '' : 'hidden'}">
                    <div class="settings-fixed-fields-card">
                        <div class="settings-section-head compact"><div><h5>Field Names</h5><p>Rename standard labels used by forms and views.</p></div></div>
                        <div class="settings-fixed-field-list">
                            ${defs.map(def => `
                                <div class="settings-fixed-field-row" data-scope="${escapeHtml(scope.key)}" data-key="${escapeHtml(def.key)}">
                                    <span class="settings-fixed-field-default">${escapeHtml(def.defaultLabel)}</span>
                                    <input type="text" class="settings-fixed-field-input" value="${escapeHtml(labels[def.key] || def.defaultLabel)}" placeholder="${escapeHtml(def.defaultLabel)}">
                                </div>
                            `).join('')}
                        </div>
                    </div>

                    <div class="settings-fixed-fields-card settings-custom-fields-wrap">
                        <div class="settings-section-head compact"><div><h5>Custom Details</h5><p>Add extra fields and choose the field type.</p></div></div>
                        <div class="settings-custom-field-list">
                            ${fields.map((field, index) => `
                                <div class="settings-custom-field-card" data-scope="${scope.key}" data-index="${index}">
                                    <div class="settings-custom-field-grid">
                                        <input type="text" class="settings-custom-label-input" value="${escapeHtml(field.label)}" placeholder="Field label">
                                        <select class="settings-custom-type-input">
                                            ${FIELD_TYPES.map(type => `<option value="${type.value}" ${type.value === field.type ? 'selected' : ''}>${escapeHtml(type.label)}</option>`).join('')}
                                        </select>
                                        <input type="text" class="settings-custom-options-input ${field.type === 'select' ? '' : 'hidden'}" value="${escapeHtml((field.options || []).join(', '))}" placeholder="Options for dropdown, separated by comma">
                                    </div>
                                    <div class="settings-custom-actions">
                                        <button type="button" class="settings-move-btn" data-dir="up">↑</button>
                                        <button type="button" class="settings-move-btn" data-dir="down">↓</button>
                                        <button type="button" class="settings-delete-btn">✕</button>
                                    </div>
                                </div>
                            `).join('') || `<div class="empty-text">No custom details yet.</div>`}
                        </div>

                        <div class="settings-add-field-panel ${ui.addOpen ? 'open' : ''}">
                            <button type="button" class="btn-outline settings-add-custom-field-btn" data-scope="${scope.key}">${ui.addOpen ? 'Cancel' : 'Add Detail'}</button>
                            <div class="settings-add-field-form ${ui.addOpen ? '' : 'hidden'}" data-scope-form="${scope.key}">
                                <div class="settings-add-field-grid">
                                    <label class="settings-input-card">
                                        <span>Field Label</span>
                                        <input type="text" class="settings-draft-label-input" value="${escapeHtml(draft.label)}" placeholder="Example: Sales #">
                                    </label>
                                    <label class="settings-input-card">
                                        <span>Field Type</span>
                                        <select class="settings-draft-type-input">
                                            ${FIELD_TYPES.map(type => `<option value="${type.value}" ${type.value === draft.type ? 'selected' : ''}>${escapeHtml(type.label)}</option>`).join('')}
                                        </select>
                                    </label>
                                    <label class="settings-input-card settings-draft-options-wrap ${draft.type === 'select' ? '' : 'hidden'}">
                                        <span>Dropdown Options</span>
                                        <input type="text" class="settings-draft-options-input" value="${escapeHtml(draft.options || '')}" placeholder="Option 1, Option 2, Option 3">
                                    </label>
                                </div>
                                <div class="settings-add-field-actions">
                                    <button type="button" class="btn-primary settings-create-custom-field-btn" data-scope="${scope.key}">Create Field</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            bindCustomFieldEditor(scope.key, shell);
        });
        bindScopeToggles();
    }

    function bindCustomFieldEditor(scopeKey, shell) {
        shell.querySelectorAll('.settings-fixed-field-row').forEach(row => {
            const key = row.dataset.key;
            row.querySelector('.settings-fixed-field-input')?.addEventListener('input', e => {
                if (!workingSettings.fieldLabels[scopeKey]) workingSettings.fieldLabels[scopeKey] = {};
                workingSettings.fieldLabels[scopeKey][key] = String(e.target.value || '').trim() || (FIELD_LABEL_DEFS[scopeKey].find(item => item.key === key)?.defaultLabel || key);
            });
        });

        shell.querySelector('.settings-add-custom-field-btn')?.addEventListener('click', () => {
            const ui = getEditorUi(scopeKey);
            ui.addOpen = !ui.addOpen;
            if (ui.addOpen) ensureFieldDraft(scopeKey);
            renderCustomFieldEditors();
        });

        shell.querySelector('.settings-draft-label-input')?.addEventListener('input', e => {
            ensureFieldDraft(scopeKey).label = e.target.value;
        });
        shell.querySelector('.settings-draft-type-input')?.addEventListener('change', e => {
            const draft = ensureFieldDraft(scopeKey);
            draft.type = e.target.value;
            if (draft.type !== 'select') draft.options = '';
            renderCustomFieldEditors();
        });
        shell.querySelector('.settings-draft-options-input')?.addEventListener('input', e => {
            ensureFieldDraft(scopeKey).options = e.target.value;
        });
        shell.querySelector('.settings-create-custom-field-btn')?.addEventListener('click', () => {
            const ui = getEditorUi(scopeKey);
            const draft = ensureFieldDraft(scopeKey);
            const label = String(draft.label || '').trim();
            if (!label) {
                shell.querySelector('.settings-draft-label-input')?.focus();
                return;
            }
            const field = {
                id: `field-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                label,
                type: draft.type || 'text',
                options: draft.type === 'select' ? uniqueOptions(String(draft.options || '').split(',').map(v => v.trim())) : []
            };
            workingSettings.customFields[scopeKey] = [...(workingSettings.customFields[scopeKey] || []), field];
            ui.addOpen = false;
            ui.draft = { label: '', type: 'text', options: '' };
            ui.expanded = true;
            renderCustomFieldEditors();
        });

        shell.querySelectorAll('.settings-custom-field-card').forEach(card => {
            const index = Number(card.dataset.index);
            const field = workingSettings.customFields[scopeKey][index];
            card.querySelector('.settings-custom-label-input')?.addEventListener('input', e => field.label = e.target.value);
            card.querySelector('.settings-custom-type-input')?.addEventListener('change', e => {
                field.type = e.target.value;
                if (field.type !== 'select') field.options = [];
                renderCustomFieldEditors();
            });
            card.querySelector('.settings-custom-options-input')?.addEventListener('input', e => field.options = uniqueOptions(String(e.target.value || '').split(',').map(v => v.trim())));
            card.querySelector('.settings-delete-btn')?.addEventListener('click', () => {
                workingSettings.customFields[scopeKey].splice(index, 1);
                renderCustomFieldEditors();
            });
            card.querySelectorAll('.settings-move-btn').forEach(btn => btn.addEventListener('click', () => {
                const target = btn.dataset.dir === 'up' ? index - 1 : index + 1;
                const list = workingSettings.customFields[scopeKey];
                if (target < 0 || target >= list.length) return;
                [list[index], list[target]] = [list[target], list[index]];
                renderCustomFieldEditors();
            }));
        });
    }

    function renderFieldLabelEditors() {
        return;
    }


    function renderCalculationEditors() {
        const shell = document.getElementById('settings-calculation-controls');
        if (!shell || !workingSettings) return;
        const calc = workingSettings.calculations || DEFAULT_CALCULATIONS;
        const rules = normalizeCalculationRules(calc.rules || DEFAULT_CALCULATION_RULES);
        workingSettings.calculations.rules = rules;
        const fieldCatalog = getCalculationFieldCatalog(workingSettings);
        const fieldOptions = fieldCatalog.map(item => `<option value="${escapeHtml(item.value)}">${escapeHtml(item.label)}</option>`).join('');
        const resultOptions = RESULT_FIELD_OPTIONS.map(item => `<option value="${escapeHtml(item.key)}">${escapeHtml(item.label)}</option>`).join('');
        const operatorOptions = CALCULATION_OPERATORS.map(item => `<option value="${escapeHtml(item)}">${escapeHtml(item || '—')}</option>`).join('');
        const conditionOptions = CONDITION_OPERATORS.map(item => `<option value="${escapeHtml(item)}">${escapeHtml(item || '—')}</option>`).join('');

        shell.innerHTML = `
            <div class="settings-fixed-fields-card settings-calculation-builder-card">
                <div class="settings-section-head compact">
                    <div>
                        <h5>Calculation Builder</h5>
                        <p>Use one row per result. Select the result field, pick the fields to calculate with, then add a condition only when needed.</p>
                    </div>
                    <div class="settings-calc-builder-actions">
                        <button type="button" class="btn-outline" id="settings-add-calc-rule-btn">Add Row</button>
                        <button type="button" class="btn-outline" id="settings-reset-calc-rules-btn">Reset Defaults</button>
                    </div>
                </div>
                <div class="settings-calc-builder-scroll">
                    <table class="settings-calc-builder-table">
                        <thead>
                            <tr>
                                <th>On</th>
                                <th>Result</th>
                                <th>Field A</th>
                                <th>Op</th>
                                <th>Field B</th>
                                <th>Op</th>
                                <th>Field C</th>
                                <th>If Field</th>
                                <th>Condition</th>
                                <th>If Value</th>
                                <th>Else</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rules.map(rule => `
                                <tr data-rule-id="${escapeHtml(rule.id)}">
                                    <td><input type="checkbox" data-role="active" ${rule.active ? 'checked' : ''}></td>
                                    <td><select data-role="result">${resultOptions}</select></td>
                                    <td><select data-role="a"><option value="">—</option>${fieldOptions}</select></td>
                                    <td><select data-role="op1">${operatorOptions}</select></td>
                                    <td><select data-role="b"><option value="">—</option>${fieldOptions}</select></td>
                                    <td><select data-role="op2">${operatorOptions}</select></td>
                                    <td><select data-role="c"><option value="">—</option>${fieldOptions}</select></td>
                                    <td><select data-role="conditionField"><option value="">—</option>${fieldOptions}</select></td>
                                    <td><select data-role="conditionOperator">${conditionOptions}</select></td>
                                    <td><input type="text" data-role="conditionValue" value="${escapeHtml(rule.conditionValue)}" placeholder="e.g. 0 or Invoiced"></td>
                                    <td><select data-role="elseValue"><option value="">—</option>${fieldOptions}</select></td>
                                    <td>
                                        <div class="settings-calc-row-actions">
                                            <button type="button" class="btn-outline settings-calc-move-btn" data-dir="up">↑</button>
                                            <button type="button" class="btn-outline settings-calc-move-btn" data-dir="down">↓</button>
                                            <button type="button" class="btn-outline settings-calc-delete-btn">Delete</button>
                                        </div>
                                    </td>
                                </tr>
                                <tr class="settings-calc-preview-row">
                                    <td colspan="12"><div class="settings-calc-preview-text">${escapeHtml(buildRulePreview(rule))}</div></td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div class="settings-calc-footer-grid">
                    <label>
                        <span>Trend Chart Top Accounts</span>
                        <input type="number" id="settings-calc-top-accounts" min="1" step="1" value="${escapeHtml(calc.trendTopAccountsLimit)}">
                    </label>
                    <div class="settings-calc-footer-note">The table above controls the report calculations. This input only controls how many accounts appear in the trend chart.</div>
                </div>
            </div>
        `;

        const rowsEls = Array.from(shell.querySelectorAll('tbody tr[data-rule-id]'));
        rowsEls.forEach((rowEl, index) => {
            const rule = rules[index];
            const setValue = (role, value) => {
                const el = rowEl.querySelector(`[data-role="${role}"]`);
                if (el) el.value = value || '';
            };
            setValue('result', rule.result);
            setValue('a', rule.a);
            setValue('op1', rule.op1);
            setValue('b', rule.b);
            setValue('op2', rule.op2);
            setValue('c', rule.c);
            setValue('conditionField', rule.conditionField);
            setValue('conditionOperator', rule.conditionOperator);
            setValue('elseValue', rule.elseValue);

            rowEl.querySelectorAll('select, input').forEach(control => {
                const eventName = control.tagName === 'INPUT' && control.type === 'text' ? 'input' : 'change';
                control.addEventListener(eventName, () => {
                    rule.active = !!rowEl.querySelector('[data-role="active"]').checked;
                    rule.result = rowEl.querySelector('[data-role="result"]').value;
                    rule.a = rowEl.querySelector('[data-role="a"]').value;
                    rule.op1 = rowEl.querySelector('[data-role="op1"]').value;
                    rule.b = rowEl.querySelector('[data-role="b"]').value;
                    rule.op2 = rowEl.querySelector('[data-role="op2"]').value;
                    rule.c = rowEl.querySelector('[data-role="c"]').value;
                    rule.conditionField = rowEl.querySelector('[data-role="conditionField"]').value;
                    rule.conditionOperator = rowEl.querySelector('[data-role="conditionOperator"]').value;
                    rule.conditionValue = rowEl.querySelector('[data-role="conditionValue"]').value;
                    rule.elseValue = rowEl.querySelector('[data-role="elseValue"]').value;
                    renderCalculationEditors();
                });
            });

            rowEl.querySelectorAll('.settings-calc-move-btn').forEach(btn => btn.addEventListener('click', () => {
                const target = btn.dataset.dir === 'up' ? index - 1 : index + 1;
                if (target < 0 || target >= rules.length) return;
                [rules[index], rules[target]] = [rules[target], rules[index]];
                renderCalculationEditors();
            }));
            rowEl.querySelector('.settings-calc-delete-btn')?.addEventListener('click', () => {
                rules.splice(index, 1);
                renderCalculationEditors();
            });
        });

        shell.querySelector('#settings-add-calc-rule-btn')?.addEventListener('click', () => {
            rules.push(createEmptyCalculationRule());
            renderCalculationEditors();
        });
        shell.querySelector('#settings-reset-calc-rules-btn')?.addEventListener('click', () => {
            workingSettings.calculations.rules = normalizeCalculationRules(DEFAULT_CALCULATION_RULES);
            workingSettings.calculations.trendTopAccountsLimit = DEFAULT_CALCULATIONS.trendTopAccountsLimit;
            renderCalculationEditors();
        });
        shell.querySelector('#settings-calc-top-accounts')?.addEventListener('input', e => {
            workingSettings.calculations.trendTopAccountsLimit = Math.max(1, Math.round(Number(e.target.value) || 1));
        });
    }

    function openSettingsModal() {
        workingSettings = clone(getSettings());
        renderThemePalette();
        renderOptionGroups();
        renderCustomFieldEditors();
        renderCalculationEditors();
        document.getElementById("settings-modal")?.classList.remove("hidden");
    }

    function closeSettingsModal() { document.getElementById("settings-modal")?.classList.add("hidden"); }

    function applyAll(settings) {
        applyTheme(settings.theme);
        applyOptionGroups(settings);
        applyFieldLabels(settings);
        document.dispatchEvent(new CustomEvent("pm:custom-fields-render"));
        document.dispatchEvent(new CustomEvent("pm:reports-calculation-changed", { detail: settings }));
    }

    document.addEventListener("DOMContentLoaded", () => {
        const currentSettings = getSettings();
        applyAll(currentSettings);
        document.getElementById("settings-btn")?.addEventListener("click", openSettingsModal);
        document.getElementById("close-settings-modal-btn")?.addEventListener("click", closeSettingsModal);
        document.getElementById("settings-save-btn")?.addEventListener("click", () => {
            const saved = saveSettings(workingSettings || getSettings());
            applyAll(saved);
            closeSettingsModal();
        });
        document.getElementById("settings-reset-btn")?.addEventListener("click", () => {
            workingSettings = clone(readDefaultsFromDom());
            renderThemePalette();
            renderOptionGroups();
            renderCustomFieldEditors();
                renderCalculationEditors();
        });
        document.getElementById("settings-modal")?.addEventListener("click", event => {
            if (event.target?.id === "settings-modal") closeSettingsModal();
        });
        document.addEventListener(EVENT_NAME, event => applyAll(event.detail || getSettings()));
    });

    window.PMSettings = {
        themes: THEMES,
        getSettings,
        saveSettings,
        applyAll,
        ensureSelectValue,
        getCustomFieldDefs,
        renderCustomFields,
        collectCustomFieldValues,
        mapToCustomDetails,
        customDetailsToMap,
        getFieldLabel,
        applyFieldLabels,
        fieldLabelDefs: FIELD_LABEL_DEFS,
        defaultCalculations: DEFAULT_CALCULATIONS,
        defaultCalculationRules: DEFAULT_CALCULATION_RULES,
        calculationResultOptions: RESULT_FIELD_OPTIONS,
        eventName: EVENT_NAME
    };
})();
