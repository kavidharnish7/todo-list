const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const prioritySelect = document.getElementById('priority-select');
const list = document.getElementById('todo-list');
const taskCount = document.getElementById('task-count');
const progressText = document.getElementById('progress-text');
const progressFill = document.getElementById('progress-fill');
const emptyState = document.getElementById('empty-state');
const emptyMessage = document.getElementById('empty-message');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterBtns = document.querySelectorAll('.filter-btn');
const themeToggle = document.getElementById('theme-toggle');
const dateLabel = document.getElementById('date-label');

let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all';

// Display today's date
dateLabel.textContent = new Date().toLocaleDateString(undefined, {
  weekday: 'long',
  month: 'short',
  day: 'numeric',
});

// Theme setup
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') {
  document.body.classList.add('dark');
  themeToggle.textContent = '☀️';
}

themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark');
  localStorage.setItem('theme', isDark ? 'dark' : 'light');
  themeToggle.textContent = isDark ? '☀️' : '🌙';
});

function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateProgress() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const active = total - completed;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressFill.style.width = `${percent}%`;
  progressText.textContent = `${percent}% completed`;
  taskCount.textContent = `${active} task${active === 1 ? '' : 's'} left`;
}

function startEdit(task, spanEl) {
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'edit-input';
  editInput.value = task.text;

  const commit = () => {
    const newText = editInput.value.trim();
    if (newText) {
      tasks = tasks.map((t) => (t.id === task.id ? { ...t, text: newText } : t));
      saveTasks();
    }
    render();
  };

  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') commit();
    if (e.key === 'Escape') render();
  });
  editInput.addEventListener('blur', commit);

  spanEl.replaceWith(editInput);
  editInput.focus();
  editInput.select();
}

function render() {
  list.innerHTML = '';

  const filtered = tasks.filter((task) => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden');
    if (currentFilter === 'completed') {
      emptyMessage.textContent = 'No completed tasks yet.';
    } else if (currentFilter === 'active' && tasks.length > 0) {
      emptyMessage.textContent = 'All caught up! Nothing active left.';
    } else {
      emptyMessage.textContent = 'No tasks here yet. Add one above!';
    }
  } else {
    emptyState.classList.add('hidden');
  }

  filtered.forEach((task) => {
    const li = document.createElement('li');
    li.className = 'todo-item';

    const left = document.createElement('div');
    left.className = 'todo-left';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const span = document.createElement('span');
    span.className = `todo-text ${task.completed ? 'completed' : ''}`;
    span.textContent = task.text;
    span.addEventListener('dblclick', () => startEdit(task, span));

    left.append(checkbox, span);

    const priority = task.priority || 'medium';
    const badge = document.createElement('span');
    badge.className = `badge ${priority}`;
    badge.textContent = priority;

    const actions = document.createElement('div');
    actions.className = 'actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn';
    editBtn.textContent = '✎';
    editBtn.title = 'Edit task';
    editBtn.addEventListener('click', () => startEdit(task, span));

    const delBtn = document.createElement('button');
    delBtn.className = 'action-btn delete';
    delBtn.textContent = '×';
    delBtn.title = 'Delete task';
    delBtn.addEventListener('click', () => deleteTask(task.id, li));

    actions.append(editBtn, delBtn);
    li.append(left, badge, actions);
    list.appendChild(li);
  });

  updateProgress();
}

function addTask(text, priority) {
  tasks.unshift({ id: Date.now(), text, priority, completed: false });
  saveTasks();
  render();
}

function toggleTask(id) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
  saveTasks();
  render();
}

function deleteTask(id, element) {
  element.classList.add('removing');
  setTimeout(() => {
    tasks = tasks.filter((t) => t.id !== id);
    saveTasks();
    render();
  }, 180);
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text, prioritySelect.value);
  input.value = '';
  input.focus();
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearCompletedBtn.addEventListener('click', () => {
  tasks = tasks.filter((t) => !t.completed);
  saveTasks();
  render();
});

render();