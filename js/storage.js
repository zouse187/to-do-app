// Key im localStorage
const STORAGE_KEY = 'doit_state';
const SCHEMA_VERSION = 0.2;

const DEFAULT_NOTE_ID = 'default';

// Grundzustand der App
const DEFAULT_STATE = {
  version: SCHEMA_VERSION,
  smallNote: '',
  activeNoteId: DEFAULT_NOTE_ID,
  notes: [
    { id: DEFAULT_NOTE_ID, title: 'Notes', content: '' }
  ],
  updatedAt: null
};

// Notizen aus localStorage ergeben immer ein sauberes, gültiges Array
function normalizeNotes(parsed) {
  if (Array.isArray(parsed.notes) && parsed.notes.length > 0) {
    return parsed.notes
      .filter((item) => item && typeof item.id === 'string')
      .map((item, index) => ({
        id: item.id,
        title: typeof item.title === 'string' && item.title.trim()
          ? item.title.trim()
          : `Note ${index + 1}`,
        content: typeof item.content === 'string' ? item.content : ''
      }));
  }

  // Migration vom bisherigen Einzel-Notizfeld
  const legacyNote = typeof parsed.note === 'string' ? parsed.note : '';
  return [{ id: DEFAULT_NOTE_ID, title: 'Notes', content: legacyNote }];
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // Kopie vom Grundzustand zurück geben, falls noch nichts gespeichert wurde
    if (!raw) return {
      ...DEFAULT_STATE,
      notes: DEFAULT_STATE.notes.map((n) => ({ ...n }))
    };

    const parsed = JSON.parse(raw); // Wandelt den Text in ein JS-Objekt um
    const notes = normalizeNotes(parsed);
    const hasActive = notes.some((n) => n.id === parsed.activeNoteId);
    const activeNoteId = hasActive ? parsed.activeNoteId : notes[0].id;

    // Mischt gespeicherte Felder mit Standardfeldern
    return {
      version: SCHEMA_VERSION,
      smallNote: typeof parsed.smallNote === 'string' ? parsed.smallNote : '',
      activeNoteId,
      notes,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : null
    };
  } catch {
    return {
      ...DEFAULT_STATE,
      notes: DEFAULT_STATE.notes.map((n) => ({ ...n }))
    };
  }
}

export function saveState(partialState) {
  const current = loadState();
  // Baut neuen Zustand zusammen
  const nextState = {
    ...current,
    ...partialState,
    version: SCHEMA_VERSION,
    updatedAt: new Date().toISOString()
  };

  // Schreibt alles als JSON-String in den Speicher
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
  return nextState;
}
