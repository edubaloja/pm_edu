/**
 * File: apps/folders/foldersData.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

// apps/folders/foldersData.js
const FoldersDB = {
    storageKey: "folders",

    getFolders() {
        const folders = JSON.parse(localStorage.getItem(this.storageKey)) || [];
        return Array.isArray(folders) ? folders.map(folder => this.normalizeFolder(folder)) : [];
    },

    saveFolders(folders) {
        localStorage.setItem(this.storageKey, JSON.stringify(Array.isArray(folders) ? folders : []));
    },

    normalizeFolder(folder) {
        return {
            folderId: folder.folderId,
            folderName: folder.folderName || folder.name || "",
            description: folder.description || "",
            color: folder.color || "#F8BBD0",
            customTable: folder.customTable && typeof folder.customTable === "object" ? folder.customTable : undefined,
            items: Array.isArray(folder.items) ? folder.items.map(item => this.normalizeItem(item)) : []
        };
    },

    normalizeItem(item) {
        const remarksList = Array.isArray(item?.remarksList)
            ? item.remarksList.filter(Boolean)
            : (item?.remarks ? String(item.remarks).split(/\r?\n/).map(x => x.trim()).filter(Boolean) : []);

        return {
            type: item?.type || "",
            id: item?.id || item?.projectId || item?.soId || item?.poId || "",
            projectId: item?.projectId || "",
            soId: item?.soId || "",
            poId: item?.poId || "",
            name: item?.name || item?.label || "",
            manualStatus: item?.manualStatus || "",
            remarks: item?.remarks || remarksList.join("\n"),
            remarksList
        };
    },

    createFolder(name, description) {
        const folders = this.getFolders();
        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        const newFolder = {
            folderId: Date.now(),
            folderName: name,
            description: description,
            color: "#F8BBD0",
            createdBy: actorName,
            updatedBy: actorName,
            items: []
        };

        folders.push(newFolder);
        this.saveFolders(folders);
        return newFolder;
    },

    updateFolderItem(folderId, itemId, updates = {}) {
        const folders = this.getFolders();
        const folder = folders.find(entry => String(entry.folderId) === String(folderId));
        if (!folder) return;

        const item = (folder.items || []).find(entry => String(entry.id) === String(itemId));
        if (!item) return;

        if ("manualStatus" in updates) item.manualStatus = updates.manualStatus || "";
        item.updatedBy = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        if ("remarks" in updates) item.remarks = updates.remarks || "";
        if ("remarksList" in updates) {
            item.remarksList = Array.isArray(updates.remarksList) ? updates.remarksList.filter(Boolean) : [];
            item.remarks = item.remarksList.join("\n");
        }

        this.saveFolders(folders);
    }
};
