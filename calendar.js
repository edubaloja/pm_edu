/**
 * File: apps/calendar/calendar.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

document.addEventListener("DOMContentLoaded", () => {
    const calendarGrid = document.querySelector(".calendar-grid");
    const calendarTitle = document.getElementById("calendar-title");
    const prevMonthBtn = document.getElementById("prev-month");
    const nextMonthBtn = document.getElementById("next-month");
    const todayBtn = document.getElementById("today-btn");

    if (!calendarGrid || !calendarTitle) return;

    let currentDate = new Date();

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text || "";
        return div.innerHTML;
    }

    function getPriorityClass(priority) {
        if (priority === "high") return "priority-high";
        if (priority === "mid") return "priority-mid";
        return "priority-low";
    }

    function parseLocalDate(dateString) {
        if (!dateString) return null;
        const parts = String(dateString).split("-");
        if (parts.length !== 3) return null;

        const year = Number(parts[0]);
        const month = Number(parts[1]) - 1;
        const day = Number(parts[2]);

        const date = new Date(year, month, day);
        if (Number.isNaN(date.getTime())) return null;
        return date;
    }

function getTasks() {
    try {
        const tasks = JSON.parse(localStorage.getItem("pm_tasks")) || [];
        if (!Array.isArray(tasks)) return [];

        return tasks.map(task => ({
            id: task.id ?? task.taskId ?? "",
            name: task.name ?? task.taskName ?? "",
            dueDate: task.dueDate || "",
            priority: task.priority || "mid",
            isDone: Boolean(task.isDone),
            notes: task.notes || "",
            linkType: task.linkType || "",
            linkLabel: task.linkLabel || task.linkedProject || "",
            projectId: task.projectId || "",
            soId: task.soId || "",
            poId: task.poId || ""
        }));
    } catch {
        return [];
    }
}

    function getTasksForDate(year, month, day) {
        return getTasks().filter(task => {
            if (!task.dueDate) return false;

            const taskDate = parseLocalDate(task.dueDate);
            if (!taskDate) return false;

            return (
                taskDate.getFullYear() === year &&
                taskDate.getMonth() === month &&
                taskDate.getDate() === day
            );
        });
    }

    function getProjectEventsForDate(year, month, day) {
        return getCalendarEventsFromProjects().filter(event => {
            if (!event.date) return false;

            const eventDate = parseLocalDate(event.date);
            if (!eventDate) return false;

            return (
                eventDate.getFullYear() === year &&
                eventDate.getMonth() === month &&
                eventDate.getDate() === day
            );
        });
    }

    function renderCalendar() {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const firstDay = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const today = new Date();

        calendarTitle.textContent = currentDate.toLocaleString("default", {
            month: "long",
            year: "numeric"
        });

        calendarGrid.innerHTML = `
            <div class="day-name">Sun</div>
            <div class="day-name">Mon</div>
            <div class="day-name">Tue</div>
            <div class="day-name">Wed</div>
            <div class="day-name">Thu</div>
            <div class="day-name">Fri</div>
            <div class="day-name">Sat</div>
        `;

        for (let i = 0; i < firstDay; i++) {
            calendarGrid.innerHTML += `<div class="day-cell empty"></div>`;
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const isToday =
                day === today.getDate() &&
                month === today.getMonth() &&
                year === today.getFullYear();

            const tasksForDay = getTasksForDate(year, month, day);
            const projectEventsForDay = getProjectEventsForDate(year, month, day);

const taskHtml = tasksForDay
    .map(task => {
        const doneClass = task.isDone ? " task-done" : "";
        const taskId = task.id ?? task.taskId ?? "";
        const taskName = task.name ?? task.taskName ?? "Untitled Task";

        return `
            <button
                type="button"
                class="calendar-task-badge ${getPriorityClass(task.priority)}${doneClass}"
                data-task-id="${taskId}"
            >
                ${escapeHtml(taskName)}
            </button>
        `;
    })
    .join("");
            const projectEventHtml = projectEventsForDay
                .map(event => `
                    <button
                        type="button"
                        class="calendar-task-badge calendar-project-badge"
                        data-kind="${event.level}"
                        data-level="${event.level}"
                        data-project-id="${event.projectId || ""}"
                        data-so-id="${event.soId || ""}"
                        data-po-id="${event.poId || ""}"
                    >
                        ${escapeHtml(event.title)}
                    </button>
                `)
                .join("");

            calendarGrid.innerHTML += `
                <div class="day-cell ${isToday ? "today" : ""}" data-date="${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}">
                    <div class="calendar-day-number">${day}</div>
                    <div class="calendar-day-items">
                        ${taskHtml}
                        ${projectEventHtml}
                    </div>
                </div>
            `;
        }

        const totalCells = firstDay + daysInMonth;
        const remainingCells = (7 - (totalCells % 7)) % 7;

        for (let i = 0; i < remainingCells; i++) {
            calendarGrid.innerHTML += `<div class="day-cell empty"></div>`;
        }

        attachCalendarTaskEvents();
        attachCalendarDayCellEvents();
    }

    function attachCalendarDayCellEvents() {
        const dayCells = calendarGrid.querySelectorAll(".day-cell[data-date]");

        dayCells.forEach(cell => {
            cell.addEventListener("click", (event) => {
                if (event.target.closest(".calendar-task-badge")) return;
                const dueDate = cell.dataset.date || "";
                if (typeof window.openNewTaskModalWithDate === "function") {
                    window.openNewTaskModalWithDate(dueDate);
                } else if (typeof window.openNewTaskModalFromCalendar === "function") {
                    window.openNewTaskModalFromCalendar({ dueDate });
                }
            });
        });
    }

    function attachCalendarTaskEvents() {
        const taskBadges = calendarGrid.querySelectorAll(".calendar-task-badge");

        taskBadges.forEach(badge => {
            badge.addEventListener("click", (e) => {
                e.stopPropagation();

                const taskId = badge.dataset.taskId;
                if (taskId && typeof window.openTaskModalById === "function") {
                    window.openTaskModalById(taskId);
                }
            });
        });

        const projectBadges = calendarGrid.querySelectorAll(".calendar-project-badge");

        projectBadges.forEach(badge => {
            badge.addEventListener("click", (e) => {
                e.stopPropagation();

                const level = badge.dataset.level;
                const projectId = badge.dataset.projectId;
                const soId = badge.dataset.soId;
                const poId = badge.dataset.poId;

                if (level === "project" && typeof window.openEditProjectModal === "function") {
                    window.openEditProjectModal(projectId);
                    return;
                }

                if (level === "so" && typeof window.openProjectSalesOrderFromCalendar === "function") {
                    window.openProjectSalesOrderFromCalendar(projectId, soId);
                    return;
                }

                if (level === "po" && typeof window.openProjectPurchaseOrderFromCalendar === "function") {
                    window.openProjectPurchaseOrderFromCalendar(projectId, soId, poId);
                }
            });
        });
    }

    if (prevMonthBtn) {
        prevMonthBtn.addEventListener("click", () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        });
    }

    if (nextMonthBtn) {
        nextMonthBtn.addEventListener("click", () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        });
    }

    if (todayBtn) {
        todayBtn.addEventListener("click", () => {
            currentDate = new Date();
            renderCalendar();
        });
    }

    document.addEventListener("pm:projects-changed", renderCalendar);
    document.addEventListener("pm:tasks-changed", renderCalendar);

    window.renderCalendar = renderCalendar;
    renderCalendar();
});

function getCalendarEventsFromProjects() {
    const projects = ProjectsDB.getProjects();
    const events = [];

    projects.forEach(project => {
        if (project.orderDate) {
            events.push({
                date: project.orderDate,
                level: "project",
                projectId: project.projectId,
                soId: "",
                poId: "",
                title: `Project: ${project.projectId} | ${project.opportunityName || "-"}`
            });
        }

        (project.salesOrders || []).forEach(so => {
            if (so.ebsShipDate) {
                events.push({
                    date: so.ebsShipDate,
                    level: "so",
                    projectId: project.projectId,
                    soId: so.soId,
                    poId: "",
                    title: `SO Ship: ${so.soNumber || so.soId}`
                });
            }

            if (so.inHandsDate) {
                events.push({
                    date: so.inHandsDate,
                    level: "so",
                    projectId: project.projectId,
                    soId: so.soId,
                    poId: "",
                    title: `SO In Hands: ${so.soNumber || so.soId}`
                });
            }

            if (so.invoiceDate) {
                events.push({
                    date: so.invoiceDate,
                    level: "so",
                    projectId: project.projectId,
                    soId: so.soId,
                    poId: "",
                    title: `SO Invoice: ${so.soNumber || so.soId}`
                });
            }

            (so.purchaseOrders || []).forEach(po => {
                if (po.shipDate) {
                    events.push({
                        date: po.shipDate,
                        level: "po",
                        projectId: project.projectId,
                        soId: so.soId,
                        poId: po.poId,
                        title: `PO Ship: ${po.vendorPO || po.poId}`
                    });
                }

                if (po.inHandsDate) {
                    events.push({
                        date: po.inHandsDate,
                        level: "po",
                        projectId: project.projectId,
                        soId: so.soId,
                        poId: po.poId,
                        title: `PO In Hands: ${po.vendorPO || po.poId}`
                    });
                }
            });
        });
    });

    return events;
}