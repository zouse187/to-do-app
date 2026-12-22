import { loadState, saveState } from './storage.js';
import { registerServiceWorker } from './sw-register.js';

const DEBOUNCE_MS = 300;
const noteInput = document.getElementById('noteInput');

function init() {
  const state = loadState();

  // Damit bei fehlenden Elementen init() nicht abbricht
  if (noteInput) {
    noteInput.value = state.note;

    let timerId = null;

    // Speichern ohne auf DEBOUNCE zu warten
    const flushSave = () => {
      if (timerId !== null) {
        clearTimeout(timerId);
        timerId = null;
      }
      saveState({ note: noteInput.value });
    };

    // Bei jeder Eingabe den Timer neu starten
    noteInput.addEventListener('input', () => {
      clearTimeout(timerId);
      timerId = setTimeout(() => {
        saveState({ note: noteInput.value });
        timerId = null;
      }, DEBOUNCE_MS);
    });

    // Offene Änderungen speichern
    window.addEventListener('pagehide', flushSave);
  }

  registerServiceWorker('./sw.js');
}

init();
