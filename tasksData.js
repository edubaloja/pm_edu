/**
 * File: apps/tasks/tasksData.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

const TasksDB = {
    storageKey: "pm_tasks",

    getTasks() {
        return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    },

    saveTasks(tasks) {
        localStorage.setItem(this.storageKey, JSON.stringify(tasks));

        if (typeof document !== "undefined") {
            document.dispatchEvent(new CustomEvent("pm:tasks-changed"));
        }
    },

    createTask(taskData) {
        const tasks = this.getTasks();

        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";

        const newTask = {
            taskId: Date.now(),
            taskName: taskData.taskName,
            dueDate: taskData.dueDate || "",
            priority: taskData.priority || "mid",
            linkedProject: taskData.linkedProject || "",
            notes: taskData.notes || "",
            isDone: false,
            createdBy: actorName,
            updatedBy: actorName,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        tasks.unshift(newTask);
        this.saveTasks(tasks);
        return newTask;
    },

    updateTask(taskId, taskData) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.taskId === taskId);

        if (!task) return;

        task.taskName = taskData.taskName;
        task.dueDate = taskData.dueDate || "";
        task.priority = taskData.priority || "mid";
        task.linkedProject = taskData.linkedProject || "";
        task.notes = taskData.notes || "";
        task.updatedBy = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        task.updatedAt = new Date().toISOString();

        this.saveTasks(tasks);
    },

    toggleTaskDone(taskId, isDone) {
        const tasks = this.getTasks();
        const task = tasks.find(t => t.taskId === taskId);

        if (!task) return;

        task.isDone = isDone;
        task.updatedBy = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        task.updatedAt = new Date().toISOString();

        this.saveTasks(tasks);
    },

    deleteTask(taskId) {
        const tasks = this.getTasks().filter(t => t.taskId !== taskId);
        this.saveTasks(tasks);
    }
};