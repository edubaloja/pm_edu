/**
 * File: apps/notes/notesData.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

const NotesDB = {
    storageKey: "pm_notes",

    getNotes() {
        return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    },

    saveNotes(notes) {
        localStorage.setItem(this.storageKey, JSON.stringify(notes));
    },

    createNote(body, color = "yellow") {
        const notes = this.getNotes();

        const actorName = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";

        const newNote = {
            noteId: Date.now(),
            body,
            color,
            createdBy: actorName,
            updatedBy: actorName,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        notes.unshift(newNote);
        this.saveNotes(notes);
        return newNote;
    },

    updateNote(noteId, body, color) {
        const notes = this.getNotes();
        const note = notes.find(n => n.noteId === noteId);

        if (!note) return;

        note.body = body;
        note.color = color;
        note.updatedBy = typeof PMUser !== "undefined" && typeof PMUser.getDisplayName === "function" ? PMUser.getDisplayName() : "Guest";
        note.updatedAt = new Date().toISOString();

        this.saveNotes(notes);
    },

    deleteNote(noteId) {
        const notes = this.getNotes().filter(n => n.noteId !== noteId);
        this.saveNotes(notes);
    }
};