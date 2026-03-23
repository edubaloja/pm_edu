/**
 * File: apps/reports/reportsView.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

(function () {
    const DEFAULT_FY_END = '2026-12-31';

    const state = {
        periodType: 'monthly',
        periodValue: '',
        fyEnd: DEFAULT_FY_END,
        account: ''
    };

    const qs = (id) => document.getElementById(id);

    function getPmSettings() {
        try {
            return typeof PMSettings !== 'undefined' && typeof PMSettings.getSettings === 'function'
                ? PMSettings.getSettings()
                : null;
        } catch {
            return null;
        }
    }

    function getCalcSettings() {
        const defaults = typeof PMSettings !== 'undefined' ? (PMSettings.defaultCalculations || {}) : {};
        return { ...defaults, ...(getPmSettings()?.calculations || {}) };
    }

    function normalizeRules(rules) {
        return Array.isArray(rules) ? rules.filter(rule => rule && rule.result) : [];
    }

    function getRules() {
        const calc = getCalcSettings();
        const defaults = typeof PMSettings !== 'undefined' ? (PMSettings.defaultCalculationRules || []) : [];
        return normalizeRules(calc.rules && calc.rules.length ? calc.rules : defaults);
    }

    function readCustomValue(entity, fieldId) {
        if (!entity || !fieldId) return '';
        if (entity.customDetailsMap && Object.prototype.hasOwnProperty.call(entity.customDetailsMap, fieldId)) return entity.customDetailsMap[fieldId];
        const details = Array.isArray(entity.customDetails) ? entity.customDetails : [];
        const match = details.find(item => item && item.fieldId === fieldId);
        return match ? match.value : '';
    }

    function resolveOperandValue(ref, context) {
        if (!ref) return 0;
        if (String(ref).startsWith('number:')) return parseNumber(String(ref).split(':')[1]);
        if (String(ref).startsWith('result.')) return parseNumber(context.results[String(ref).split('.').slice(1).join('.')]);
        if (ref === 'purchaseTotals.totalCOGS') return parseNumber(context.totals.totalCOGS);
        if (ref === 'purchaseTotals.totalFreightEstimate') return parseNumber(context.totals.totalFreightEstimate);
        if (ref === 'purchaseTotals.totalRevenue') return parseNumber(context.totals.totalRevenue);
        if (ref === 'purchaseTotals.freightEstimateMarkedUp') {
            return parseNumber(context.totals.totalFreightEstimate) * parseNumber(context.so?.desiredFreightMargin || 0 || 0);
        }
        if (String(ref).includes('.custom.')) {
            const [scope, , fieldId] = String(ref).split('.');
            const entity = scope === 'project' ? context.project : scope === 'salesOrder' ? context.so : context.primaryPo;
            const raw = readCustomValue(entity, fieldId);
            return Number.isFinite(Number(raw)) ? Number(raw) : raw || 0;
        }
        const parts = String(ref).split('.');
        const [scope, ...rest] = parts;
        const key = rest.join('.');
        const entity = scope === 'project' ? context.project : scope === 'salesOrder' ? context.so : scope === 'purchaseOrder' ? context.primaryPo : null;
        const raw = entity && key ? entity[key] : '';
        return Number.isFinite(Number(raw)) && String(raw).trim() !== '' ? Number(raw) : raw || 0;
    }

    function compareValues(left, operator, rightRaw) {
        if (!operator) return true;
        const rightNumber = Number(rightRaw);
        const leftNumber = Number(left);
        const bothNumeric = String(rightRaw).trim() !== '' && Number.isFinite(leftNumber) && Number.isFinite(rightNumber);
        const a = bothNumeric ? leftNumber : String(left ?? '').trim().toLowerCase();
        const b = bothNumeric ? rightNumber : String(rightRaw ?? '').trim().toLowerCase();
        if (operator === '==') return a == b;
        if (operator === '!=') return a != b;
        if (operator === '>') return a > b;
        if (operator === '>=') return a >= b;
        if (operator === '<') return a < b;
        if (operator === '<=') return a <= b;
        return true;
    }

    function applyOperator(current, operator, nextValue) {
        const a = parseNumber(current);
        const b = parseNumber(nextValue);
        if (!operator) return current;
        if (operator === '+') return a + b;
        if (operator === '-') return a - b;
        if (operator === '*') return a * b;
        if (operator === '/') return b !== 0 ? a / b : 0;
        return current;
    }

    function evaluateRuleExpression(rule, context) {
        let result = resolveOperandValue(rule.a, context);
        if (rule.op1 && rule.b) result = applyOperator(result, rule.op1, resolveOperandValue(rule.b, context));
        if (rule.op2 && rule.c) result = applyOperator(result, rule.op2, resolveOperandValue(rule.c, context));
        return Number.isFinite(Number(result)) ? Number(result) : parseNumber(result);
    }

    function runCalculationRules(project, so, totals) {
        const primaryPo = Array.isArray(so?.purchaseOrders) && so.purchaseOrders.length ? so.purchaseOrders[0] : null;
        const context = { project, so, totals, primaryPo, results: {} };
        getRules().forEach(rule => {
            if (!rule?.active || !rule.result) return;
            const conditionPassed = !rule.conditionField || !rule.conditionOperator
                ? true
                : compareValues(resolveOperandValue(rule.conditionField, context), rule.conditionOperator, rule.conditionValue);
            const value = conditionPassed
                ? evaluateRuleExpression(rule, context)
                : resolveOperandValue(rule.elseValue || 'number:0', context);
            context.results[rule.result] = Number.isFinite(Number(value)) ? Number(value) : parseNumber(value);
        });
        return context.results;
    }

    function safeProjects() {
        try {
            return typeof ProjectsDB !== 'undefined' && typeof ProjectsDB.getProjects === 'function'
                ? ProjectsDB.getProjects()
                : [];
        } catch (error) {
            console.error('Reports: unable to read projects data.', error);
            return [];
        }
    }

    function parseNumber(value) {
        const n = Number(value);
        return Number.isFinite(n) ? n : 0;
    }

    function money(value) {
        return `$${parseNumber(value).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    }

    function pct(value) {
        return `${(parseNumber(value) * 100).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}%`;
    }

    function isoDate(input) {
        if (!input) return null;
        const date = new Date(input);
        if (Number.isNaN(date.getTime())) return null;
        return date;
    }

    function ymd(date) {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    }

    function monthKey(date) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }

    function monthLabel(key) {
        const [year, month] = key.split('-').map(Number);
        return new Date(year, month - 1, 1).toLocaleDateString('en-US', {
            month: 'long',
            year: 'numeric'
        });
    }

    function quarterKey(date) {
        const q = Math.floor(date.getMonth() / 3) + 1;
        return `${date.getFullYear()}-Q${q}`;
    }

    function quarterLabel(key) {
        const [year, quarter] = key.split('-');
        return `${quarter} ${year}`;
    }

    function yearKey(date) {
        return String(date.getFullYear());
    }

    function computeFiscalRange(periodEndDate) {
        const end = isoDate(periodEndDate) || isoDate(DEFAULT_FY_END) || new Date();
        const endMonth = end.getMonth() + 1;
        const endDay = end.getDate();
        const start = new Date(end.getFullYear() - 1, endMonth - 1, endDay + 1);
        return { start, end };
    }

    function fiscalYearKey(date, fyEndInput) {
        const fyEnd = isoDate(fyEndInput) || isoDate(DEFAULT_FY_END) || new Date();
        const endMonth = fyEnd.getMonth();
        const endDay = fyEnd.getDate();
        const sameOrBeforeEnd =
            date.getMonth() < endMonth ||
            (date.getMonth() === endMonth && date.getDate() <= endDay);
        const endYear = sameOrBeforeEnd ? date.getFullYear() : date.getFullYear() + 1;
        return `FY ${endYear}`;
    }

    function periodKeyForDate(date, periodType, fyEndInput) {
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
        if (periodType === 'monthly') return monthKey(date);
        if (periodType === 'quarterly') return quarterKey(date);
        if (periodType === 'yearly') return yearKey(date);
        return fiscalYearKey(date, fyEndInput);
    }

    function periodLabel(key, type) {
        if (!key) return '-';
        if (type === 'monthly') return monthLabel(key);
        if (type === 'quarterly') return quarterLabel(key);
        return key;
    }

    function isPrebill(so) {
        return String(so.prebill || '').toLowerCase() === 'yes' || so.prebill === true;
    }

    function isSample(project) {
        return String(project.orderType || '').toLowerCase().includes('sample');
    }

    function isShipped(po) {
        const text = `${po.shipmentStatus || ''} ${po.poStatus || ''}`.toLowerCase();
        return text.includes('shipped') || text.includes('in transit') || text.includes('deliver');
    }

    function isOpenOrder(so) {
        const status = String(so.orderStatus || '').toLowerCase();
        return !status.includes('cancel') &&
            !status.includes('complete') &&
            !status.includes('closed') &&
            !so.invoiceNumber;
    }

    function chooseSalesOrderDate(project, so) {
        return (
            isoDate(so.invoiceDate) ||
            isoDate(so.orderDate) ||
            isoDate(project.orderDate) ||
            isoDate(so.ebsShipDate) ||
            isoDate(so.createdAt) ||
            isoDate(project.createdAt) ||
            new Date()
        );
    }

    function flattenSalesOrders(projects) {
        const rows = [];

        projects.forEach(project => {
            const salesOrders = Array.isArray(project.salesOrders) ? project.salesOrders : [];

            salesOrders.forEach(so => {
                const totals =
                    typeof ProjectsDB !== 'undefined' && typeof ProjectsDB.calcSalesOrderTotals === 'function'
                        ? ProjectsDB.calcSalesOrderTotals(so)
                        : {
                            totalFreightEstimate: 0,
                            totalCOGS: 0,
                            totalRevenue: 0,
                            grossMargin: 0,
                            gmPreFreight: 0,
                            gmWithFreight: 0,
                            startingMargin: 0,
                            marginDifference: 0
                        };

                const results = runCalculationRules(project, so, totals);
                const adjustedRevenue = parseNumber(results.reportRevenue);
                const effectiveFreightCharge = parseNumber(results.effectiveFreightCharge);
                const adjustedMargin = parseNumber(results.grossMargin);
                const adjustedGmWithFreight = parseNumber(results.grossMarginWithFreight);
                const adjustedGmPreFreight = parseNumber(results.grossMarginPreFreight);
                const adjustedStartingMargin = adjustedGmPreFreight;
                const adjustedMarginDifference = parseNumber(results.marginDifference);

                rows.push({
                    project,
                    so,
                    date: chooseSalesOrderDate(project, so),
                    account: so.clientAccount || so.clientName || '-',
                    totals: {
                        ...totals,
                        totalRevenue: adjustedRevenue,
                        grossMargin: adjustedMargin,
                        freightCharge: effectiveFreightCharge,
                        gmPreFreight: adjustedGmPreFreight,
                        gmWithFreight: adjustedGmWithFreight,
                        startingMargin: adjustedStartingMargin,
                        marginDifference: adjustedMarginDifference
                    }
                });
            });
        });

        return rows;
    }

    function getAvailablePeriods(rows, periodType, fyEnd) {
        const keys = [
            ...new Set(
                rows
                    .map(row => periodKeyForDate(row.date, periodType, fyEnd))
                    .filter(Boolean)
            )
        ];
        return keys.sort().reverse();
    }

    function filterRows(rows) {
        return rows.filter(row => {
            if (state.account && row.account !== state.account) return false;
            const key = periodKeyForDate(row.date, state.periodType, state.fyEnd);
            return !state.periodValue || key === state.periodValue;
        });
    }

    function aggregateRows(rows) {
        const count = rows.length;
        const revenue = rows.reduce((sum, row) => sum + parseNumber(row.totals.totalRevenue), 0);
        const freight = rows.reduce((sum, row) => sum + parseNumber(row.totals.freightCharge), 0);
        const cost = rows.reduce((sum, row) => sum + parseNumber(row.totals.totalCOGS), 0);
        const margin = rows.reduce((sum, row) => sum + parseNumber(row.totals.grossMargin), 0);
        const totalFreightEstimate = rows.reduce(
            (sum, row) => sum + parseNumber(row.totals.totalFreightEstimate),
            0
        );

        const gmPre =
            revenue - freight !== 0
                ? ((revenue - freight) - (cost - totalFreightEstimate)) / (revenue - freight)
                : 0;

        const gmWith = revenue !== 0 ? margin / revenue : 0;
        const startingMargin = gmPre;
        const marginDiff = gmWith - startingMargin;

        return { count, revenue, freight, cost, margin, gmPre, gmWith, startingMargin, marginDiff };
    }

    function getOslaRows(projects) {
        const rows = [];
        projects.forEach(project => {
            (project.salesOrders || []).forEach(so => {
                const sla = String(
                    so.sla ||
                    (
                        typeof ProjectsDB !== 'undefined' &&
                        typeof ProjectsDB.getSalesOrderSlaLabel === 'function'
                            ? ProjectsDB.getSalesOrderSlaLabel(so.ebsShipDate)
                            : ''
                    ) ||
                    ''
                );

                if (/OSLA/i.test(sla)) {
                    rows.push({
                        project: project.projectId || project.opportunityName || '-',
                        so: so.soNumber || so.soId || '-',
                        sla
                    });
                }
            });
        });
        return rows;
    }

    function buildTrendData(rows) {
    const filteredRows = rows.filter(row => !state.account || row.account === state.account);

    const monthKeys = [
        ...new Set(
            filteredRows
                .map(row => monthKey(row.date))
                .filter(Boolean)
        )
    ].sort();

    const byAccount = new Map();

    filteredRows.forEach(row => {
        const account = row.account || '-';
        const month = monthKey(row.date);
        if (!month) return;

        if (!byAccount.has(account)) {
            byAccount.set(account, {
                account,
                monthly: new Map(),
                totalRevenue: 0
            });
        }

        const item = byAccount.get(account);
        if (!item.monthly.has(month)) {
            item.monthly.set(month, {
                gmWithSum: 0,
                count: 0
            });
        }

        const bucket = item.monthly.get(month);
        bucket.gmWithSum += parseNumber(row.totals.gmWithFreight);
        bucket.count += 1;
        item.totalRevenue += parseNumber(row.totals.totalRevenue);
    });

    const accounts = [...byAccount.values()]
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, Math.max(1, parseInt(getCalcSettings().trendTopAccountsLimit || 5, 10)))
        .map(item => ({
            account: item.account,
            values: monthKeys.map(month => {
                const bucket = item.monthly.get(month);
                const gmWith = bucket && bucket.count ? bucket.gmWithSum / bucket.count : null;
                return {
                    month,
                    label: monthLabel(month),
                    value: gmWith
                };
            })
        }));

    return {
        months: monthKeys.slice(-6),
        series: accounts.map(accountSeries => ({
            account: accountSeries.account,
            values: accountSeries.values.slice(-6)
        }))
    };
}

    function renderMiniChart(rows) {
    const container = qs('reports-mini-chart');
    const caption = qs('reports-mini-chart-caption');
    const legend = qs('reports-mini-chart-legend');

    if (!container || !caption || !legend) return;

    const trend = buildTrendData(rows);
    const months = trend.months || [];
    const series = trend.series || [];

    if (!months.length || !series.length) {
        container.innerHTML = '<div class="empty-text">No trend data yet</div>';
        legend.innerHTML = '<div class="empty-text">No accounts</div>';
        caption.textContent = 'Month-to-month movement';
        return;
    }

    const width = 420;
    const height = 170;
    const padLeft = 18;
    const padRight = 10;
    const padTop = 18;
    const padBottom = 30;

    const allValues = series.flatMap(item =>
        item.values
            .map(point => point.value)
            .filter(value => value !== null && Number.isFinite(value))
            .map(value => value * 100)
    );

    if (!allValues.length) {
        container.innerHTML = '<div class="empty-text">No trend data yet</div>';
        legend.innerHTML = '<div class="empty-text">No accounts</div>';
        caption.textContent = 'Month-to-month movement';
        return;
    }

    const max = Math.max(...allValues, 1);
    const min = Math.min(...allValues, 0);
    const range = Math.max(max - min, 1);
    const stepX = months.length > 1 ? (width - padLeft - padRight) / (months.length - 1) : 0;

    const yForValue = (value) => {
        const normalized = ((value * 100) - min) / range;
        return height - padBottom - normalized * (height - padTop - padBottom);
    };

    const xForIndex = (index) => padLeft + (stepX * index);

    const gridValues = [min, min + range / 2, max];

    const colorClasses = [
        { line: 'chart-line-1', point: 'chart-point-1' },
        { line: 'chart-line-2', point: 'chart-point-2' },
        { line: 'chart-line-3', point: 'chart-point-3' },
        { line: 'chart-line-4', point: 'chart-point-4' },
        { line: 'chart-line-5', point: 'chart-point-5' }
    ];

    legend.innerHTML = series.map((item, index) => {
        const color = colorClasses[index % colorClasses.length];
        return `
            <div class="reports-mini-chart-legend-item">
                <span class="reports-mini-chart-legend-swatch ${color.line}"></span>
                <span class="reports-mini-chart-legend-label">${item.account}</span>
            </div>
        `;
    }).join('');

    const seriesSvg = series.map((item, seriesIndex) => {
        const color = colorClasses[seriesIndex % colorClasses.length];

        const plotted = item.values.map((point, index) => {
            if (point.value === null || !Number.isFinite(point.value)) return null;
            return {
                ...point,
                x: xForIndex(index),
                y: yForValue(point.value),
                pct: point.value * 100
            };
        });

        const validPoints = plotted.filter(Boolean);
        if (!validPoints.length) return '';

        const path = validPoints
            .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
            .join(' ');

        return `
            <path class="chart-series-line ${color.line}" d="${path}"></path>
            ${validPoints.map(point => `
                <circle class="chart-point ${color.point}" cx="${point.x}" cy="${point.y}" r="3.5"></circle>
            `).join('')}
        `;
    }).join('');

    const monthLabels = months.map((month, index) => {
        const shortLabel = new Date(`${month}-01`).toLocaleDateString('en-US', {
            month: 'short'
        });
        return `
            <text class="chart-label" x="${xForIndex(index)}" y="${height - 8}" text-anchor="middle">${shortLabel}</text>
        `;
    }).join('');

    const yLabels = gridValues.map(value => {
        const y = height - padBottom - ((value - min) / range) * (height - padTop - padBottom);
        return `
            <line class="chart-grid-line" x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}"></line>
            <text class="chart-label" x="${padLeft}" y="${y - 4}" text-anchor="start">${value.toFixed(1)}%</text>
        `;
    }).join('');

    container.innerHTML = `
        <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-label="Monthly Margin With Freight by Account">
            ${yLabels}
            <line class="chart-axis-line" x1="${padLeft}" y1="${height - padBottom}" x2="${width - padRight}" y2="${height - padBottom}"></line>
            ${seriesSvg}
            ${monthLabels}
        </svg>
    `;

    caption.textContent = state.account
        ? `Monthly GM With-Freight for ${state.account}`
        : 'Top accounts by revenue, shown month to month';
}

    function renderBreakdown(allRows) {
        const tbody = qs('reports-breakdown-body');
        if (!tbody) return;

        const map = new Map();

        allRows.forEach(row => {
            if (state.account && row.account !== state.account) return;

            const key = periodKeyForDate(row.date, state.periodType, state.fyEnd);
            if (!key) return;

            if (!map.has(key)) map.set(key, []);
            map.get(key).push(row);
        });

        const entries = [...map.entries()].sort((a, b) => (a[0] < b[0] ? 1 : -1));

        if (!entries.length) {
            tbody.innerHTML =
                '<tr><td colspan="7" class="empty-text">No rows found for the selected filters</td></tr>';
            return;
        }

        tbody.innerHTML = entries
            .map(([key, rows]) => {
                const agg = aggregateRows(rows);
                return `
                    <tr>
                        <td>${periodLabel(key, state.periodType)}</td>
                        <td>${agg.count}</td>
                        <td>${money(agg.revenue)}</td>
                        <td>${money(agg.freight)}</td>
                        <td>${money(agg.cost)}</td>
                        <td class="${agg.margin < 0 ? 'report-negative' : ''}">${money(agg.margin)}</td>
                        <td class="${agg.gmWith < 0 ? 'report-negative' : 'report-positive'}">${pct(agg.gmWith)}</td>
                    </tr>
                `;
            })
            .join('');
    }

    function renderScopedOrders(rows) {
        const tbody = qs('reports-orders-body');
        const caption = qs('reports-scope-caption');
        if (!tbody || !caption) return;

        caption.textContent = `${rows.length} row${rows.length === 1 ? '' : 's'}`;

        if (!rows.length) {
            tbody.innerHTML =
                '<tr><td colspan="8" class="empty-text">No sales orders found for the selected filters</td></tr>';
            return;
        }

        const sorted = [...rows].sort((a, b) => b.date - a.date).slice(0, 50);

        tbody.innerHTML = sorted
            .map(({ project, so, date, account, totals }) => `
                <tr>
                    <td>${project.projectId || project.opportunityName || '-'}</td>
                    <td>${so.soNumber || so.soId || '-'}</td>
                    <td>${account || '-'}</td>
                    <td>${ymd(date) || '-'}</td>
                    <td>${so.orderStatus || '-'}</td>
                    <td>${money(totals.totalRevenue)}</td>
                    <td>${money(totals.totalCOGS)}</td>
                    <td class="${totals.grossMargin < 0 ? 'report-negative' : ''}">${money(totals.grossMargin)}</td>
                </tr>
            `)
            .join('');
    }

    function renderKpis(projects, rows, scopedRows) {
        const openOrders = rows.filter(({ so }) => isOpenOrder(so));
        const invoicedOrders = rows.filter(
            ({ project, so }) => !!so.invoiceNumber || !!so.invoiceDate || !!project.isInvoiced
        );
        const prebillOrders = rows.filter(({ so }) => isPrebill(so));
        const sampleProjects = projects.filter(project => isSample(project));
        const allPos = rows.flatMap(({ so }) => (Array.isArray(so.purchaseOrders) ? so.purchaseOrders : []));
        const shippedCount = allPos.filter(isShipped).length;
        const oslaRows = getOslaRows(projects);

        const setText = (id, value) => {
            const el = qs(id);
            if (el) el.textContent = value;
        };

        const openAgg = aggregateRows(openOrders);
        const invAgg = aggregateRows(invoicedOrders);
        const preAgg = aggregateRows(prebillOrders);

        let sampleRevenue = 0;
        sampleProjects.forEach(project => {
            (project.salesOrders || []).forEach(so => {
                sampleRevenue +=
                    parseNumber(so.ebsSubTotal) +
                    parseNumber(so.freightCharge) +
                    parseNumber(so.otherRevenue);
            });
        });

        setText('reports-open-orders', `${openOrders.length} | ${money(openAgg.revenue)}`);
        setText('reports-invoiced-orders', `${invoicedOrders.length} | ${money(invAgg.revenue)}`);
        setText('reports-prebill-orders', `${prebillOrders.length} | ${money(preAgg.revenue)}`);
        setText('reports-samples', `${sampleProjects.length} | ${money(sampleRevenue)}`);
        setText('reports-shipped', String(shippedCount));
        setText('reports-osla-count', String(oslaRows.length));

        const summary = aggregateRows(scopedRows);
        const summaryFields = [
            ['reports-revenue', money(summary.revenue)],
            ['reports-freight', money(summary.freight)],
            ['reports-cost', money(summary.cost)],
            ['reports-margin', money(summary.margin)],
            ['reports-gm-pre', pct(summary.gmPre)],
            ['reports-gm-with', pct(summary.gmWith)],
            ['reports-starting-margin', pct(summary.startingMargin)],
            ['reports-margin-diff', pct(summary.marginDiff)]
        ];

        summaryFields.forEach(([id, text]) => {
            const el = qs(id);
            if (!el) return;

            el.textContent = text;
            el.classList.remove('positive', 'negative');

            if (id === 'reports-margin' || id === 'reports-margin-diff') {
                const value = id === 'reports-margin' ? summary.margin : summary.marginDiff;
                el.classList.add(value < 0 ? 'negative' : 'positive');
            }
        });

        const caption = qs('reports-period-caption');
        if (caption) {
            const fyEnd = isoDate(state.fyEnd) || isoDate(DEFAULT_FY_END) || new Date();
            const fyRange = computeFiscalRange(fyEnd);
            const periodText =
                state.periodType === 'fiscal'
                    ? `${state.periodValue || 'All Fiscal Years'} · FY end ${ymd(fyEnd)} · start ${ymd(fyRange.start)}`
                    : `${periodLabel(state.periodValue, state.periodType) || 'All Periods'}`;

            caption.textContent = `${periodText}${state.account ? ` · ${state.account}` : ''}`;
        }
    }

    function populateAccountFilter(rows) {
        const select = qs('reports-account-filter');
        if (!select) return;

        const current = state.account;
        const accounts = [...new Set(rows.map(row => row.account).filter(Boolean))].sort((a, b) =>
            a.localeCompare(b)
        );

        select.innerHTML =
            '<option value="">All Accounts</option>' +
            accounts
                .map(account => `<option value="${account.replace(/"/g, '&quot;')}">${account}</option>`)
                .join('');

        select.value = current && accounts.includes(current) ? current : '';
        state.account = select.value;
    }

    function populatePeriods(rows) {
        const select = qs('reports-period-value');
        if (!select) return;

        const current = state.periodValue;
        const periods = getAvailablePeriods(rows, state.periodType, state.fyEnd);

        select.innerHTML = periods
            .map(period => `<option value="${period}">${periodLabel(period, state.periodType)}</option>`)
            .join('');

        state.periodValue = periods.includes(current) ? current : periods[0] || '';

        if (!periods.length) {
            select.innerHTML = '<option value="">No Periods</option>';
            state.periodValue = '';
        }

        select.value = state.periodValue;
    }

    function renderReports() {
        const projects = safeProjects();
        const rows = flattenSalesOrders(projects);

        populateAccountFilter(rows);
        populatePeriods(rows);

        const scopedRows = filterRows(rows);

        renderKpis(projects, rows, scopedRows);
        renderMiniChart(rows);
        renderBreakdown(rows);
        renderScopedOrders(scopedRows);
    }

    function bindEvents() {
        const periodType = qs('reports-period-type');
        const periodValue = qs('reports-period-value');
        const fyEnd = qs('reports-fy-end');
        const account = qs('reports-account-filter');
        const refresh = qs('reports-refresh-btn');

        if (periodType) {
            periodType.addEventListener('change', () => {
                state.periodType = periodType.value;
                state.periodValue = '';
                renderReports();
            });
        }

        if (periodValue) {
            periodValue.addEventListener('change', () => {
                state.periodValue = periodValue.value;
                renderReports();
            });
        }

        if (fyEnd) {
            fyEnd.addEventListener('change', () => {
                state.fyEnd = fyEnd.value || DEFAULT_FY_END;
                if (state.periodType === 'fiscal') state.periodValue = '';
                renderReports();
            });
        }

        if (account) {
            account.addEventListener('change', () => {
                state.account = account.value;
                renderReports();
            });
        }

        if (refresh) {
            refresh.addEventListener('click', renderReports);
        }

        document.addEventListener('pm:viewchange', event => {
            if (event.detail && event.detail.targetId === 'reports-view') {
                renderReports();
            }
        });

        window.addEventListener('storage', event => {
            const storageKey =
                typeof ProjectsDB !== 'undefined' ? ProjectsDB.storageKey : 'pm_projects_v5';

            if (event.key === storageKey) {
                renderReports();
            }
        });

        document.addEventListener('pm:reports-calculation-changed', renderReports);
        document.addEventListener('pm:field-labels-changed', renderReports);
    }

    document.addEventListener('DOMContentLoaded', () => {
        const periodType = qs('reports-period-type');
        const fyEnd = qs('reports-fy-end');

        if (periodType) state.periodType = periodType.value || 'monthly';
        if (fyEnd) state.fyEnd = fyEnd.value || DEFAULT_FY_END;

        bindEvents();
        renderReports();
    });
})();