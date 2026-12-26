import { loadState, saveState } from './storage.js';
import { registerServiceWorker } from './sw-register.js';

const DEBOUNCE_MS = 300;

const tabTodos = document.getElementById('tabTodos');
const tabNotes = document.getElementById('tabNotes');

const todosView = document.getElementById('todosView');
const addTodoBtn = document.getElementById('addTodoBtn');
const smallNoteInput = document.getElementById('smallNoteInput');


const notesView = document.getElementById('notesView');
const noteSelection = document.getElementById('noteSelection');
const addNoteBtn = document.getElementById('addNoteBtn');
const deleteNoteBtn = document.getElementById('deleteNoteBtn');
const noteInput = document.getElementById('noteInput');

const addNoteWindow = document.getElementById('addNoteWindow');
const newNoteTitleInput = document.getElementById('newNoteTitleInput');
const cancelAddNoteBtn = document.getElementById('cancelAddNoteBtn');
const confirmAddNoteBtn = document.getElementById('confirmAddNoteBtn');

const deleteNoteWindow = document.getElementById('deleteNoteWindow');
const cancelDeleteNoteBtn = document.getElementById('cancelDeleteNoteBtn');
const confirmDeleteNoteBtn = document.getElementById('confirmDeleteNoteBtn');

let smallNoteTimerId = null;
let noteTimerId = null;
let appState = null;

// Verhindert Zoom (2+ Finger) und iOS-Gesten-Zoom
function preventZoom() {
  document.addEventListener(
    'touchmove',
    (event) => {
      if (event.touches.length > 1) {
        event.preventDefault();
      }
    },
    { passive: false }
  );

  document.addEventListener('gesturestart', (event) => {
    event.preventDefault();
  });
}

function autoResizeTextarea(textarea) {
  if (!textarea) return;

  // Erst auf auto/0 setzen, damit das Feld beim Löschen von Text auch wieder schrumpfen kann
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
}

function setActiveTab(tabName) {
  const isTodos = tabName === 'todos';

  todosView?.classList.toggle('hidden', !isTodos);
  notesView?.classList.toggle('hidden', isTodos);

  tabTodos?.classList.toggle('active', isTodos);
  tabNotes?.classList.toggle('active', !isTodos);
}

function getActiveNote() {
  if (!appState?.notes?.length) return null;
  return (
    appState.notes.find((n) => n.id === appState.activeNoteId) ?? appState.notes[0]
  );
}

function renderNoteDropdown() {
  if (!noteSelection || !appState) return;

  noteSelection.innerHTML = '';

  for (const note of appState.notes) {
    const option = document.createElement('option');
    option.value = note.id;
    option.textContent = note.title;
    option.selected = note.id === appState.activeNoteId;
    noteSelection.appendChild(option);
  }
  updateDeleteNoteBtnState();
}

function loadNoteContent() {
  const activeNote = getActiveNote();
  if (!noteInput || !activeNote) return;

  noteInput.value = typeof activeNote.content === 'string' ? activeNote.content : '';
  autoResizeTextarea(noteInput);
}

function saveActiveNoteContent() {
  const activeNote = getActiveNote();
  if (!noteInput || !activeNote || !appState) return;

  activeNote.content = noteInput.value;
  appState = saveState({
    activeNoteId: activeNote.id,
    notes: appState.notes
  });
}

function flushSmallNote() {
  if (!smallNoteInput) return;
  if (smallNoteTimerId !== null) {
    clearTimeout(smallNoteTimerId);
    smallNoteTimerId = null;
  }
  appState = saveState({ smallNote: smallNoteInput.value });
}

function flushActiveNote() {
  if (noteTimerId !== null) {
    clearTimeout(noteTimerId);
    noteTimerId = null;
  }
  saveActiveNoteContent();
}

function createNoteId() {
  // kryptografisch zufällige UUID
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function handleConfirmAddNote() {
  const title = newNoteTitleInput.value.trim();
    if (!title) {
      newNoteTitleInput.focus();
      return;
    }

    flushActiveNote();

    const newNote = {
      id: createNoteId(),
      title,
      content: ''
    };

    const newNotes = [...appState.notes, newNote];
    appState = saveState({
      notes: newNotes,
      activeNoteId: newNote.id
    });

    renderNoteDropdown();
    loadNoteContent();
    addNoteWindow.classList.add('hidden');
}

function isDefaultNote(note) {
  if (!note) return false;
  return note.id === 'default' || note.title === 'Notes';
}

function updateDeleteNoteBtnState() {
  const activeNote = getActiveNote();

  const locked = isDefaultNote(activeNote);
  deleteNoteBtn.disabled = locked;
}

function handleConfirmDeleteNote() {
  if (noteTimerId !== null) {
    clearTimeout(noteTimerId);
    noteTimerId = null;
  }

  const activeNote = getActiveNote();

  const deletedIndex = appState.notes.findIndex((note) => note.id === activeNote.id);
  const remainingNotes = appState.notes.filter((note) => note.id !== activeNote.id);
  const nextActiveNoteId = deletedIndex > 0 ? remainingNotes[deletedIndex-1].id : remainingNotes[0].id;

  appState = saveState({
    notes: remainingNotes,
    activeNoteId: nextActiveNoteId
  });

  renderNoteDropdown();
  loadNoteContent();
  deleteNoteWindow.classList.add('hidden');
}

function init() {
  appState = loadState();

  // Startet immer mit dem To-do-Tab
  setActiveTab('todos');

  // Toggle zwischen den Tabs
  tabTodos.addEventListener('click', () => setActiveTab('todos'));
  tabNotes.addEventListener('click', () => setActiveTab('notes'));

  // --- To Dos View ---
  // Macht noch nichts
  addTodoBtn.addEventListener('click', () => {});

  if (smallNoteInput) {
    smallNoteInput.value = typeof appState.smallNote === 'string' ? appState.smallNote : '';
    autoResizeTextarea(smallNoteInput);

    smallNoteInput.addEventListener('input', () => {
      autoResizeTextarea(smallNoteInput);
      clearTimeout(smallNoteTimerId);
      smallNoteTimerId = setTimeout(flushSmallNote, DEBOUNCE_MS);
    });
  }

  // --- Notes View ---

  // Dropdwon und aktives Notizfeld aufbauen
  renderNoteDropdown();
  loadNoteContent();

  // Anderes Textfeld auswählen
  noteSelection.addEventListener('change', () => {
    flushActiveNote();
    appState.activeNoteId = noteSelection.value;
    appState = saveState({ activeNoteId: appState.activeNoteId });
    loadNoteContent();
    updateDeleteNoteBtnState();
  });

  // Delete Btn bei default disablen
  updateDeleteNoteBtnState();

  // Notiz hinzufügen
  addNoteBtn.addEventListener('click', () => {
    newNoteTitleInput.value = '';
    addNoteWindow.classList.remove('hidden');
    // newNoteTitleInput.focus();
  });

  cancelAddNoteBtn.addEventListener('click', () => {
    addNoteWindow.classList.add('hidden');
  });

  confirmAddNoteBtn.addEventListener('click', () => {
    handleConfirmAddNote();
  });

  // Notiz löschen
  deleteNoteBtn.addEventListener('click', () => {
    const activeNote = getActiveNote();
    if (!isDefaultNote(activeNote)) {
      deleteNoteWindow.classList.remove('hidden');
    }
  });

  cancelDeleteNoteBtn.addEventListener('click', () => {
    deleteNoteWindow.classList.add('hidden');
  });

  confirmDeleteNoteBtn.addEventListener('click', () => {
    handleConfirmDeleteNote();
  });

  // Textfeld eingabe
  noteInput.addEventListener('input', () => {
    autoResizeTextarea(noteInput);
    clearTimeout(noteTimerId);
    noteTimerId = setTimeout(flushActiveNote, DEBOUNCE_MS);
  });

  // Offene Änderungen speichern
  window.addEventListener('pagehide', () => {
    flushSmallNote();
    flushActiveNote();
  });

  registerServiceWorker('./sw.js');
  preventZoom();
}

init()