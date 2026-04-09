/**
 * File: apps/tasks/tasksView.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "pm_tasks";

    const tasksTableBody = document.getElementById("tasks-table-body");
    const tasksEmptyState = document.getElementById("tasks-empty-state");
    const newTaskBtn = document.getElementById("new-task-btn");
    const filterPriorityHigh = document.getElementById("filter-priority-high");
    const filterPriorityMid = document.getElementById("filter-priority-mid");
    const filterPriorityLow = document.getElementById("filter-priority-low");
    const filterStatusDone = document.getElementById("filter-status-done");

    const taskModal = document.getElementById("task-modal");
    const taskModalTitle = document.getElementById("task-modal-title");
    const closeTaskModalBtn = document.getElementById("close-task-modal");
    const saveTaskBtn = document.getElementById("save-task-btn");
    const deleteTaskBtn = document.getElementById("delete-task-btn");

    const taskNameInput = document.getElementById("task-name-input");
    const taskDueDateInput = document.getElementById("task-due-date-input");
    const taskPriorityInput = document.getElementById("task-priority-input");
    const taskLinkLevelInput = document.getElementById("task-link-level-input");
    const taskLinkEntityInput = document.getElementById("task-link-entity-input");
    const taskLinkSearchInput = document.getElementById("task-link-search-input");
    const taskLinkSearchResults = document.getElementById("task-link-search-results");
    const taskSelectedLinkedWrap = document.getElementById("task-selected-linked-wrap");
    const taskNotesInput = document.getElementById("task-notes-input");

    if (!tasksTableBody || !taskModal || !taskNameInput) return;

    let editingTaskId = null;
    let selectedLinks = [];

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text ?? "";
        return div.innerHTML;
    }

    function getTasks() {
        try {
            const tasks = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
            return Array.isArray(tasks) ? tasks : [];
        } catch {
            return [];
        }
    }

    function saveTasks(tasks) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.isArray(tasks) ? tasks : []));
    }

    function getRecordTypeWeight(type) {
        if (type === "project") return 0;
        if (type === "so") return 1;
        if (type === "po") return 2;
        return 9;
    }

    function getAllLinkableItems() {
        const projects = (typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getProjects === "function")
            ? ProjectsDB.getProjects()
            : [];

        const items = [];
        const seen = new Set();
        const pushItem = (item) => {
            const key = [item.type || "", item.projectId || "", item.soId || "", item.poId || "", item.label || ""].join("|");
            if (seen.has(key)) return;
            seen.add(key);
            item.searchText = [
                item.type,
                item.label,
                item.projectId,
                item.soId,
                item.poId,
                item.projectName,
                item.soNumber,
                item.clientName,
                item.clientAccount,
                item.vendorPO,
                item.vendorName,
                item.itemDescriptions
            ].filter(Boolean).join(" ").toLowerCase();
            items.push(item);
        };

        projects.forEach(project => {
            pushItem({
                type: "project",
                label: `${project.projectId || "-"} | ${project.opportunityName || "Untitled Project"}`,
                projectId: project.projectId || "",
                soId: "",
                poId: "",
                projectName: project.opportunityName || ""
            });

            (project.salesOrders || []).forEach(so => {
                pushItem({
                    type: "so",
                    label: `${so.soNumber || so.soId || "-"} | ${so.clientName || "-"} | ${so.clientAccount || "-"}`,
                    projectId: project.projectId || "",
                    soId: so.soId || "",
                    poId: "",
                    projectName: project.opportunityName || "",
                    soNumber: so.soNumber || so.soId || "",
                    clientName: so.clientName || "",
                    clientAccount: so.clientAccount || ""
                });

                const purchaseOrders = Array.isArray(so.purchaseOrders) ? so.purchaseOrders : [];
                purchaseOrders.forEach(po => {
                    pushItem({
                        type: "po",
                        label: `${po.vendorPO || po.poId || "-"} | ${po.vendorName || "-"} | ${so.soNumber || so.soId || "-"}`,
                        projectId: project.projectId || "",
                        soId: so.soId || "",
                        poId: po.poId || "",
                        projectName: project.opportunityName || "",
                        soNumber: so.soNumber || so.soId || "",
                        vendorPO: po.vendorPO || po.poId || "",
                        vendorName: po.vendorName || "",
                        itemDescriptions: po.itemDescriptions || ""
                    });
                });
            });
        });
        return items;
    }

    function openLinkedRecord(task, linkIndex = 0) {
        if (!task) return;

        const refs = Array.isArray(task.linkRefs) && task.linkRefs.length
            ? task.linkRefs
            : [{
                type: task.linkType || "",
                label: task.linkLabel || "",
                projectId: task.projectId || "",
                soId: task.soId || "",
                poId: task.poId || ""
            }];

        const ref = refs[linkIndex] || refs[0];
        if (!ref) return;

        if (ref.type === "project" && typeof window.openEditProjectModal === "function") {
            window.openEditProjectModal(ref.projectId);
            return;
        }
        if (ref.type === "so" && typeof window.openProjectSalesOrderFromCalendar === "function") {
            window.openProjectSalesOrderFromCalendar(ref.projectId, ref.soId);
            return;
        }
        if (ref.type === "po" && typeof window.openProjectPurchaseOrderFromCalendar === "function") {
            window.openProjectPurchaseOrderFromCalendar(ref.projectId, ref.soId, ref.poId);
        }
    }

    function getPriorityBadgeClass(priority) {
        if (priority === "high") return "task-priority-high";
        if (priority === "mid") return "task-priority-mid";
        return "task-priority-low";
    }

    function removeSelectedLinkAt(index) {
        if (index < 0 || index >= selectedLinks.length) return;
        selectedLinks.splice(index, 1);
        renderSelectedLinkPreview();
    }

    function renderSelectedLinkPreview() {
        if (!taskSelectedLinkedWrap) return;
        if (!selectedLinks.length) {
            taskSelectedLinkedWrap.innerHTML = "";
            return;
        }
        taskSelectedLinkedWrap.innerHTML = selectedLinks.map((link, index) => `
            <span class="linked-record-chip">
                <span>Linked: ${escapeHtml(link.label || "Record")}</span>
                <button type="button" class="linked-record-chip-remove" data-index="${index}" aria-label="Remove link">×</button>
            </span>
        `).join("");

        taskSelectedLinkedWrap.querySelectorAll('.linked-record-chip-remove').forEach(btn => {
            btn.addEventListener('click', (event) => {
                event.preventDefault();
                event.stopPropagation();
                removeSelectedLinkAt(Number(btn.dataset.index));
            });
        });
    }

    function resetTaskModal() {
        editingTaskId = null;
        selectedLinks = [];
        taskModalTitle.textContent = "New Task";
        taskNameInput.value = "";
        taskDueDateInput.value = "";
        taskPriorityInput.value = "mid";
        taskLinkLevelInput.value = "";
        taskLinkEntityInput.innerHTML = '<option value="">Select record</option>';
        taskLinkEntityInput.style.display = "none";
        taskLinkSearchInput.value = "";
        taskLinkSearchResults.innerHTML = "";
        taskNotesInput.value = "";
        deleteTaskBtn.style.display = "none";
        renderSelectedLinkPreview();
    }

    function openTaskModal(task = null) {
        resetTaskModal();
        if (task) {
            editingTaskId = task.id;
            selectedLinks = Array.isArray(task.linkRefs) && task.linkRefs.length
                ? task.linkRefs.map(link => ({ ...link }))
                : (task.linkLabel ? [{
                    type: task.linkType || "",
                    label: task.linkLabel || "",
                    projectId: task.projectId || "",
                    soId: task.soId || "",
                    poId: task.poId || ""
                }] : []);

            taskModalTitle.textContent = "Edit Task";
            taskNameInput.value = task.name || "";
            taskDueDateInput.value = task.dueDate || "";
            taskPriorityInput.value = task.priority || "mid";
            taskLinkLevelInput.value = task.linkType || "";
            taskLinkSearchInput.value = "";
            taskNotesInput.value = task.notes || "";
            deleteTaskBtn.style.display = "inline-flex";
        }
        renderSelectedLinkPreview();
        taskModal.classList.remove("hidden");
        taskNameInput.focus();
    }

    function closeTaskModal() {
        taskModal.classList.add("hidden");
        resetTaskModal();
    }

    function renderLinkSearchResults() {
        const query = String(taskLinkSearchInput.value || "").trim().toLowerCase();
        const selectedType = String(taskLinkLevelInput.value || "").trim();
        const allItems = getAllLinkableItems();

        let items = allItems.filter(item => {
            const matchesType = !selectedType || item.type === selectedType;
            const matchesQuery = !query || item.searchText.includes(query);
            return matchesType && matchesQuery;
        });

        items.sort((a, b) => {
            const aStarts = query ? Number(a.searchText.startsWith(query)) : 0;
            const bStarts = query ? Number(b.searchText.startsWith(query)) : 0;
            if (aStarts !== bStarts) return bStarts - aStarts;
            const typeDiff = getRecordTypeWeight(a.type) - getRecordTypeWeight(b.type);
            if (typeDiff !== 0) return typeDiff;
            return String(a.label || "").localeCompare(String(b.label || ""));
        });

        items = items.slice(0, 30);

        if (!query && !selectedType) {
            taskLinkSearchResults.innerHTML = '<div class="empty-text">Type to search Projects, Sales Orders, or Purchase Orders.</div>';
            return;
        }

        if (!items.length) {
            taskLinkSearchResults.innerHTML = '<div class="empty-text">No matching record found.</div>';
            return;
        }

        taskLinkSearchResults.innerHTML = items.map((item, idx) => `
            <button type="button" class="task-link-result-btn" data-index="${idx}">${escapeHtml(item.label)}</button>
        `).join("");

        taskLinkSearchResults.querySelectorAll(".task-link-result-btn").forEach((btn, idx) => {
            btn.addEventListener("click", () => {
                const item = items[idx];
                const alreadySelected = selectedLinks.some(link =>
                    String(link.type || "") === String(item.type || "") &&
                    String(link.projectId || "") === String(item.projectId || "") &&
                    String(link.soId || "") === String(item.soId || "") &&
                    String(link.poId || "") === String(item.poId || "")
                );
                if (!alreadySelected) selectedLinks.push({ ...item });
                if (!taskLinkLevelInput.value) {
                    taskLinkLevelInput.value = item.type || "";
                }
                taskLinkSearchInput.value = "";
                taskLinkSearchResults.innerHTML = "";
                renderSelectedLinkPreview();
            });
        });
    }

    function collectTaskPayload(existingTask = {}) {
        return {
            id: existingTask.id || Date.now(),
            name: String(taskNameInput.value || "").trim(),
            dueDate: taskDueDateInput.value || "",
            priority: taskPriorityInput.value || "mid",
            notes: String(taskNotesInput.value || "").trim(),
            isDone: Boolean(existingTask.isDone),
            linkType: selectedLinks[0]?.type || "",
            linkLabel: selectedLinks.map(link => link.label).filter(Boolean).join(" | "),
            projectId: selectedLinks[0]?.projectId || "",
            soId: selectedLinks[0]?.soId || "",
            poId: selectedLinks[0]?.poId || "",
            linkRefs: selectedLinks.map(link => ({
                type: link.type || "",
                label: link.label || "",
                projectId: link.projectId || "",
                soId: link.soId || "",
                poId: link.poId || ""
            }))
        };
    }

    function saveTask() {
        const name = String(taskNameInput.value || "").trim();
        if (!name) {
            taskNameInput.focus();
            return;
        }

        const tasks = getTasks();
        const index = tasks.findIndex(task => String(task.id) === String(editingTaskId));
        const existing = index >= 0 ? tasks[index] : {};
        const payload = collectTaskPayload(existing);

        if (index >= 0) tasks[index] = payload;
        else tasks.unshift(payload);

        saveTasks(tasks);
        closeTaskModal();
        renderTasks();
        document.dispatchEvent(new CustomEvent("pm:tasks-changed"));
    }

    function deleteTask() {
        if (!editingTaskId) return;
        const tasks = getTasks().filter(task => String(task.id) !== String(editingTaskId));
        saveTasks(tasks);
        closeTaskModal();
        renderTasks();
        document.dispatchEvent(new CustomEvent("pm:tasks-changed"));
    }

    function shouldShowTask(task) {
        const priority = String(task.priority || "mid");
        if (priority === "high" && !filterPriorityHigh?.checked) return false;
        if (priority === "mid" && !filterPriorityMid?.checked) return false;
        if (priority === "low" && !filterPriorityLow?.checked) return false;
        if (task.isDone) return Boolean(filterStatusDone?.checked);
        return true;
    }

    function renderTasks() {
        const tasks = getTasks().filter(shouldShowTask);
        tasksTableBody.innerHTML = "";

        if (!tasks.length) {
            tasksEmptyState.style.display = "block";
            return;
        }

        tasksEmptyState.style.display = "none";

        tasks.forEach(task => {
            const tr = document.createElement("tr");
            if (task.isDone) tr.classList.add("task-done-row");

            tr.innerHTML = `
                <td><input type="checkbox" class="task-checkbox" ${task.isDone ? "checked" : ""}></td>
                <td><button type="button" class="task-name-btn">${escapeHtml(task.name || "Untitled Task")}</button></td>
                <td>${escapeHtml(task.dueDate || "-")}</td>
                <td><span class="task-priority-badge ${getPriorityBadgeClass(task.priority)}">${escapeHtml(task.priority || "mid")}</span></td>
                <td>${task.linkLabel ? `<button type="button" class="task-name-btn linked-record-btn">${escapeHtml(task.linkLabel)}</button>${Array.isArray(task.linkRefs) && task.linkRefs.length > 1 ? `<div class="task-notes-cell">${escapeHtml(`${task.linkRefs.length} linked records`)}</div>` : ""}` : '<span class="task-notes-cell">-</span>'}</td>
                <td class="task-notes-cell">${escapeHtml(task.notes || "-")}</td>
            `;

            tr.querySelector(".task-checkbox")?.addEventListener("change", (event) => {
                const tasksAll = getTasks();
                const target = tasksAll.find(item => String(item.id) === String(task.id));
                if (!target) return;
                target.isDone = Boolean(event.target.checked);
                saveTasks(tasksAll);
                renderTasks();
                document.dispatchEvent(new CustomEvent("pm:tasks-changed"));
            });

            const linkedRecordBtn = tr.querySelector(".linked-record-btn");
            const taskNameBtn = tr.querySelector("td:nth-child(2) .task-name-btn");

            tr.addEventListener("click", (event) => {
                if (event.target.closest(".task-checkbox") || event.target.closest(".linked-record-btn")) return;
                openTaskModal(task);
            });

            taskNameBtn?.addEventListener("click", (event) => {
                event.stopPropagation();
                openTaskModal(task);
            });

            linkedRecordBtn?.addEventListener("click", (event) => {
                event.stopPropagation();
                openLinkedRecord(task);
            });

            tasksTableBody.appendChild(tr);
        });
    }

    newTaskBtn?.addEventListener("click", () => openTaskModal());
    closeTaskModalBtn?.addEventListener("click", closeTaskModal);
    saveTaskBtn?.addEventListener("click", saveTask);
    deleteTaskBtn?.addEventListener("click", deleteTask);
    taskModal?.addEventListener("click", (event) => {
        if (event.target === taskModal) closeTaskModal();
    });

    taskLinkLevelInput?.addEventListener("change", () => {
        selectedLinks = [];
        taskLinkSearchInput.value = "";
        renderSelectedLinkPreview();
        renderLinkSearchResults();
    });
    taskLinkSearchInput?.addEventListener("input", renderLinkSearchResults);

        [filterPriorityHigh, filterPriorityMid, filterPriorityLow, filterStatusDone].forEach(input => {
        input?.addEventListener("change", renderTasks);
    });

    document.addEventListener("pm:tasks-changed", renderTasks);

    window.openNewTaskModalWithDate = function(dueDate = "") {
        openTaskModal();
        taskDueDateInput.value = dueDate || "";
    };

    window.openNewTaskModalFromCalendar = function({ dueDate = "" } = {}) {
        openTaskModal();
        taskDueDateInput.value = dueDate || "";
    };

    window.openTaskModalById = function(taskId) {
        const tasks = getTasks();
        const task = tasks.find(item => String(item.id ?? item.taskId) === String(taskId));
        if (!task) return;
        openTaskModal(task);
    };

    document.addEventListener("pm:projects-changed", () => {
        if (!taskModal.classList.contains("hidden")) {
            renderLinkSearchResults();
        }
    });

    renderTasks();
});
