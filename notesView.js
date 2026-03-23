/**
 * File: apps/notes/notesView.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

document.addEventListener("DOMContentLoaded", () => {
    const notesBoard = document.getElementById("notes-board");
    const notesEmptyState = document.getElementById("notes-empty-state");
    const notesSearchInput = document.getElementById("notes-search-input");
    const newNoteBtn = document.getElementById("new-note-btn");

    const noteModal = document.getElementById("note-modal");
    const closeNoteModalBtn = document.getElementById("close-note-modal");
    const saveNoteBtn = document.getElementById("save-note-btn");
    const deleteNoteBtn = document.getElementById("delete-note-btn");
    const noteBodyInput = document.getElementById("note-body-input");
    const noteModalTitle = document.getElementById("note-modal-title");
    const colorOptions = document.querySelectorAll(".note-color-option");

    let currentEditingNoteId = null;
    let selectedColor = "yellow";

    function formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    }

    function getFilteredNotes() {
        const searchValue = notesSearchInput.value.trim().toLowerCase();
        const notes = NotesDB.getNotes();

        if (!searchValue) return notes;

        return notes.filter(note =>
            note.body.toLowerCase().includes(searchValue)
        );
    }

    function renderNotes() {
        const notes = getFilteredNotes();
        notesBoard.innerHTML = "";

        if (notes.length === 0) {
            notesEmptyState.style.display = "block";
            notesBoard.style.display = "none";
            return;
        }

        notesEmptyState.style.display = "none";
        notesBoard.style.display = "grid";

        notes.forEach(note => {
            const noteCard = document.createElement("div");
            noteCard.className = `sticky-note note-${note.color}`;
            noteCard.dataset.noteId = note.noteId;

            noteCard.innerHTML = `
                <div class="sticky-note-body">${escapeHtml(note.body)}</div>
                <div class="sticky-note-date">Updated: ${formatDate(note.updatedAt)}${note.updatedBy ? ` • by ${escapeHtml(note.updatedBy)}` : ""}</div>
            `;

            noteCard.addEventListener("click", () => openEditModal(note.noteId));
            notesBoard.appendChild(noteCard);
        });
    }

    function openNewModal() {
        currentEditingNoteId = null;
        noteModalTitle.textContent = "New Note";
        noteBodyInput.value = "";
        selectedColor = "yellow";
        deleteNoteBtn.style.display = "none";
        setActiveColor(selectedColor);
        noteModal.classList.remove("hidden");
        noteBodyInput.focus();
    }

    function openEditModal(noteId) {
        const note = NotesDB.getNotes().find(n => n.noteId === noteId);
        if (!note) return;

        currentEditingNoteId = noteId;
        noteModalTitle.textContent = "Edit Note";
        noteBodyInput.value = note.body;
        selectedColor = note.color || "yellow";
        deleteNoteBtn.style.display = "inline-block";
        setActiveColor(selectedColor);
        noteModal.classList.remove("hidden");
        noteBodyInput.focus();
    }

    function closeModal() {
        noteModal.classList.add("hidden");
        noteBodyInput.value = "";
        currentEditingNoteId = null;
        selectedColor = "yellow";
        setActiveColor(selectedColor);
    }

    function saveNote() {
        const body = noteBodyInput.value.trim();

        if (!body) return;

        if (currentEditingNoteId) {
            NotesDB.updateNote(currentEditingNoteId, body, selectedColor);
        } else {
            NotesDB.createNote(body, selectedColor);
        }

        closeModal();
        renderNotes();
    }

    function deleteCurrentNote() {
        if (!currentEditingNoteId) return;

        NotesDB.deleteNote(currentEditingNoteId);
        closeModal();
        renderNotes();
    }

    function setActiveColor(color) {
        colorOptions.forEach(option => {
            option.classList.toggle("active", option.dataset.color === color);
        });
    }

    function escapeHtml(text) {
        const div = document.createElement("div");
        div.textContent = text;
        return div.innerHTML;
    }

    newNoteBtn.addEventListener("click", openNewModal);
    closeNoteModalBtn.addEventListener("click", closeModal);
    saveNoteBtn.addEventListener("click", saveNote);
    deleteNoteBtn.addEventListener("click", deleteCurrentNote);

    notesSearchInput.addEventListener("input", renderNotes);

    colorOptions.forEach(option => {
        option.addEventListener("click", () => {
            selectedColor = option.dataset.color;
            setActiveColor(selectedColor);
        });
    });

    noteModal.addEventListener("click", (e) => {
        if (e.target === noteModal) {
            closeModal();
        }
    });

    renderNotes();
});