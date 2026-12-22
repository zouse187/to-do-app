const TODOS_KEY = 'doit_todos_v1';
const NOTES_KEY = 'doit_notes_v1';

let todos = JSON.parse(localStorage.getItem(TODOS_KEY) || '[]');
let notes = JSON.parse(localStorage.getItem(NOTES_KEY) || '[]');

const tabTodos = document.getElementById('tabTodos');
const tabNotes = document.getElementById('tabNotes');
const todosView = document.getElementById('todosView');
const notesView = document.getElementById('notesView');

const todoInput = document.getElementById('todoInput');
const addTodoBtn = document.getElementById('addTodoBtn');
const todoList = document.getElementById('todoList');

const noteInput = document.getElementById('noteInput');
const addNoteBtn = document.getElementById('addNoteBtn');
const noteList = document.getElementById('noteList');

// Tabs wechseln
tabTodos.addEventListener('click', () => {
  tabTodos.classList.add('active');
  tabNotes.classList.remove('active');
  todosView.classList.remove('hidden');
  notesView.classList.add('hidden');
});

tabNotes.addEventListener('click', () => {
  tabNotes.classList.add('active');
  tabTodos.classList.remove('active');
  notesView.classList.remove('hidden');
  todosView.classList.add('hidden');
});

function saveTodos() {
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
  renderTodos();
}

function saveNotes() {
  localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  renderNotes();
}

function renderTodos() {
  todoList.innerHTML = '';
  if (todos.length === 0) {
    todoList.innerHTML = '<div class="empty">Noch keine Aufgaben. Alles erledigt!</div>';
    return;
  }

  todos.forEach((todo) => {
    const el = document.createElement('div');
    el.className = 'item' + (todo.done ? ' done' : '');

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.done;
    checkbox.addEventListener('change', () => {
      todo.done = checkbox.checked;
      saveTodos();
    });

    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = todo.text;

    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', () => {
      todos = todos.filter((t) => t.id !== todo.id);
      saveTodos();
    });

    el.append(checkbox, label, delBtn);
    todoList.appendChild(el);
  });
}

function renderNotes() {
  noteList.innerHTML = '';
  if (notes.length === 0) {
    noteList.innerHTML = '<div class="empty">Noch keine Notizen gespeichert.</div>';
    return;
  }

  notes.forEach((note) => {
    const el = document.createElement('div');
    el.className = 'item note';

    const header = document.createElement('div');
    header.className = 'note-header';

    const delBtn = document.createElement('button');
    delBtn.className = 'delete-btn';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', () => {
      notes = notes.filter((n) => n.id !== note.id);
      saveNotes();
    });

    header.appendChild(delBtn);

    const text = document.createElement('div');
    text.className = 'note-text';
    text.textContent = note.text;

    el.append(header, text);
    noteList.appendChild(el);
  });
}

function addTodo() {
  const value = todoInput.value.trim();
  if (!value) return;
  todos.unshift({ id: Date.now(), text: value, done: false });
  todoInput.value = '';
  saveTodos();
}

function addNote() {
  const value = noteInput.value.trim();
  if (!value) return;
  notes.unshift({ id: Date.now(), text: value });
  noteInput.value = '';
  saveNotes();
}

addTodoBtn.addEventListener('click', addTodo);
todoInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTodo();
});
addNoteBtn.addEventListener('click', addNote);

// Service Worker registrieren
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

renderTodos();
renderNotes();
