// Key im localStorage
const STORAGE_KEY = 'doit_state';
const SCHEMA_VERSION = 1;

// Grundzustand der App
const DEFAULT_STATE = {
  version: SCHEMA_VERSION,
  note: '',
  quickNote: '',
  updatedAt: null
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    // Kopie vom Grundzustand zurück geben, falls noch nichts gespeichert wurde
    if (!raw) return { ...DEFAULT_STATE };

    // Wandelt den Text in ein JS-Objekt um
    const parsed = JSON.parse(raw);
    // Mischt gespeicherte Felder mit Standardfeldern
    return {
      ...DEFAULT_STATE,
      ...parsed,
      // Schützt vor unerwarteten Datentypen
      note: typeof parsed.note === 'string' ? parsed.note : '',
      quickNote: typeof parsed.quickNote === 'string' ? parsed.quickNote : '',
    };
  } catch {
    return { ...DEFAULT_STATE };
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
