import { loadState, saveState } from './storage.js';
import { registerServiceWorker } from './sw-register.js';

const DEBOUNCE_MS = 300;

const tabTodos = document.getElementById('tabTodos');
const tabNotes = document.getElementById('tabNotes');

const todosView = document.getElementById('todosView');
const addTodoBtn = document.getElementById('addTodoBtn');
const smallNoteInput = document.getElementById('smallNoteInput');

const notesView = document.getElementById('notesView');
const noteInput = document.getElementById('noteInput');

let noteTimerId = null;
let quickNoteTimerId = null;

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

function setActiveTab(tabName) {
  const isTodos = tabName === 'todos';

  todosView?.classList.toggle('hidden', !isTodos);
  notesView?.classList.toggle('hidden', isTodos);

  tabTodos?.classList.toggle('active', isTodos);
  tabNotes?.classList.toggle('active', !isTodos);

  if (!isTodos) {
    autoResizeTextarea();
  }
}

// Bindet ein Textfeld an seinen eigenen Schlüssel im State und gibt eine Flush-Funktion zurück.
function bindField(element, stateKey, initialValue, getTimerId, setTimerId) {
  // Damit bei fehlenden Elementen init() nicht abbricht
  if (!element) return () => {};

  element.value = initialValue;
  autoResizeTextarea();

  // Speichern ohne auf DEBOUNCE zu warten
  const flushSave = () => {
    const timerId = getTimerId();
    if (timerId !== null) {
      clearTimeout(timerId);
      setTimerId(null);
    }
    saveState({ [stateKey]: element.value });
  };

  // Bei jeder Eingabe den Timer neu starten
  element.addEventListener('input', () => {
    autoResizeTextarea();

    clearTimeout(getTimerId());
    const nextTimerId = setTimeout(() => {
      saveState({ [stateKey]: element.value });
      setTimerId(null);
    }, DEBOUNCE_MS);
    setTimerId(nextTimerId);
  });

  return flushSave;
}

function autoResizeTextarea(textarea) {
  if (!textarea) return;

  // Erst auf auto/0 setzen, damit das Feld beim Löschen von Text auch wieder schrumpfen kann
  textarea.style.height = 'auto';
  textarea.style.height = `${textarea.scrollHeight}px`;
}

function init() {
  const state = loadState();

  // Startet immer mit dem To-do-Tab
  setActiveTab('todos');

  const flushQuickNote = bindField(
    smallNoteInput,
    'quickNote',
    state.quickNote,
    () => quickNoteTimerId,
    (id) => { quickNoteTimerId = id; }
  );

  const flushNote = bindField(
    noteInput,
    'note',
    state.note,
    () => noteTimerId,
    (id) => { noteTimerId = id; }
  );

  // Toggle zwischen den Tabs
  tabTodos?.addEventListener('click', () => setActiveTab('todos'));
  tabNotes?.addEventListener('click', () => setActiveTab('notes'));

  // Macht noch nichts
  addTodoBtn?.addEventListener('click', () => {});

  // Offene Änderungen speichern
  window.addEventListener('pagehide', () => {
    flushQuickNote();
    flushNote();
  });

  registerServiceWorker('./sw.js');
  preventZoom();
}

init()