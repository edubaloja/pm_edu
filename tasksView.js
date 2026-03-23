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
    let selectedLink = null;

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

    function getAllLinkableItems() {
        const projects = (typeof ProjectsDB !== "undefined" && typeof ProjectsDB.getProjects === "function")
            ? ProjectsDB.getProjects()
            : [];

        const items = [];
        projects.forEach(project => {
            items.push({
                type: "project",
                label: `${project.projectId || "-"} | ${project.opportunityName || "Untitled Project"}`,
                projectId: project.projectId || "",
                soId: "",
                poId: ""
            });

            (project.salesOrders || []).forEach(so => {
                items.push({
                    type: "so",
                    label: `${so.soNumber || so.soId || "-"} | ${so.clientName || "-"}`,
                    projectId: project.projectId || "",
                    soId: so.soId || "",
                    poId: ""
                });

                (so.purchaseOrders || []).forEach(po => {
                    items.push({
                        type: "po",
                        label: `${po.vendorPO || po.poId || "-"} | ${po.vendorName || "-"}`,
                        projectId: project.projectId || "",
                        soId: so.soId || "",
                        poId: po.poId || ""
                    });
                });
            });
        });
        return items;
    }

    function openLinkedRecord(task) {
        if (!task) return;
        if (task.linkType === "project" && typeof window.openEditProjectModal === "function") {
            window.openEditProjectModal(task.projectId);
            return;
        }
        if (task.linkType === "so" && typeof window.openProjectSalesOrderFromCalendar === "function") {
            window.openProjectSalesOrderFromCalendar(task.projectId, task.soId);
            return;
        }
        if (task.linkType === "po" && typeof window.openProjectPurchaseOrderFromCalendar === "function") {
            window.openProjectPurchaseOrderFromCalendar(task.projectId, task.soId, task.poId);
        }
    }

    function getPriorityBadgeClass(priority) {
        if (priority === "high") return "task-priority-high";
        if (priority === "mid") return "task-priority-mid";
        return "task-priority-low";
    }

    function renderSelectedLinkPreview() {
        if (!taskSelectedLinkedWrap) return;
        if (!selectedLink?.label) {
            taskSelectedLinkedWrap.innerHTML = "";
            return;
        }
        taskSelectedLinkedWrap.innerHTML = `<span class="linked-record-chip">Linked: ${escapeHtml(selectedLink.label)}</span>`;
    }

    function resetTaskModal() {
        editingTaskId = null;
        selectedLink = null;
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
            selectedLink = task.linkLabel ? {
                type: task.linkType || "",
                label: task.linkLabel || "",
                projectId: task.projectId || "",
                soId: task.soId || "",
                poId: task.poId || ""
            } : null;

            taskModalTitle.textContent = "Edit Task";
            taskNameInput.value = task.name || "";
            taskDueDateInput.value = task.dueDate || "";
            taskPriorityInput.value = task.priority || "mid";
            taskLinkLevelInput.value = task.linkType || "";
            taskLinkSearchInput.value = task.linkLabel || "";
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
        const selectedType = taskLinkLevelInput.value;
        const items = getAllLinkableItems().filter(item => {
            const matchesType = !selectedType || item.type === selectedType;
            const matchesQuery = !query || item.label.toLowerCase().includes(query);
            return matchesType && matchesQuery;
        }).slice(0, 30);

        if (!selectedType) {
            taskLinkSearchResults.innerHTML = '<div class="empty-text">Select a link type first.</div>';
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
                selectedLink = item;
                taskLinkSearchInput.value = item.label;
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
            linkType: selectedLink?.type || "",
            linkLabel: selectedLink?.label || "",
            projectId: selectedLink?.projectId || "",
            soId: selectedLink?.soId || "",
            poId: selectedLink?.poId || ""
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
                <td>${task.linkLabel ? `<button type="button" class="task-name-btn linked-record-btn">${escapeHtml(task.linkLabel)}</button>` : '<span class="task-notes-cell">-</span>'}</td>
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
        selectedLink = null;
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
        const task = tasks.find(item => String(item.taskId) === String(taskId));
        if (!task) return;
        openTaskModal(task);
    };

    renderTasks();
});
