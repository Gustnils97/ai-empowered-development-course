import { format, isBefore, isToday, isTomorrow, parseISO } from 'date-fns';

// Todos array (Feature 1)
let todos = [];
let nextId = 1;

// Current filter (Feature 2)
let currentFilter = 'all';

// Priority filter
let currentPriorityFilter = 'all';

// Sorting state
let sortByDueDate = false;
let newlyAddedId = null;

// Theme state
const THEMES = ['ocean', 'forest', 'sunset', 'midnight'];
const DEFAULT_THEME = 'ocean';

document.addEventListener('DOMContentLoaded', () => {
    init();
});

function init() {
    // Load todos from localStorage on startup
    loadTodos();

    // Initialize theme
    initTheme();

    // Wire up add button
    const addBtn = document.getElementById('addBtn');
    const todoInput = document.getElementById('todoInput');

    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    // Wire up filter buttons
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Wire up priority filter buttons
    const priorityButtons = document.querySelectorAll('.priority-filter-btn');
    priorityButtons.forEach(btn => {
        btn.addEventListener('click', () => setPriorityFilter(btn.dataset.priority));
    });

    // Wire up sort by due date button
    const sortButton = document.getElementById('sortByDueDate');
    sortButton.addEventListener('click', toggleSortByDueDate);

    // Wire up hamburger menu toggle
    const hamburgerBtn = document.getElementById('hamburgerBtn');
    const navMenu = document.getElementById('navMenu');
    hamburgerBtn.addEventListener('click', () => {
        const isOpen = hamburgerBtn.classList.toggle('open');
        navMenu.classList.toggle('open');
        hamburgerBtn.setAttribute('aria-expanded', isOpen);
    });

    // Wire up theme switcher
    const themeBtn = document.getElementById('themeBtn');
    const themeMenu = document.getElementById('themeMenu');
    themeBtn.addEventListener('click', () => toggleThemeMenu());

    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        option.addEventListener('click', () => setTheme(option.dataset.theme));
    });

    // Close theme menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.theme-switcher')) {
            themeMenu.classList.remove('open');
        }
    });

    renderTodos();
}

// Feature 1: Add, toggle, delete todos

// Persistence: Save todos to localStorage
function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
    localStorage.setItem('nextId', nextId.toString());
}

// Persistence: Load todos from localStorage on startup
function loadTodos() {
    const savedTodos = localStorage.getItem('todos');
    const savedNextId = localStorage.getItem('nextId');

    if (savedTodos) {
        todos = JSON.parse(savedTodos);
    }

    if (savedNextId) {
        nextId = parseInt(savedNextId, 10);
    }
}

function addTodo() {
    const input = document.getElementById('todoInput');
    const dueDateInput = document.getElementById('dueDate');
    const prioritySelect = document.getElementById('prioritySelect');
    const text = input.value.trim();

    if (text === '') return;

    const newId = nextId++;
    todos.push({
        id: newId,
        text: text,
        completed: false,
        dueDate: dueDateInput.value || null,
        priority: prioritySelect.value
    });

    newlyAddedId = newId;
    input.value = '';
    dueDateInput.value = '';
    prioritySelect.value = 'medium';
    renderTodos();
    saveTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        renderTodos();
        saveTodos();
    }
}

function deleteTodo(id, event) {
    const li = event ? event.target.closest('.todo-item') : null;

    if (li) {
        li.classList.add('deleting');
        li.addEventListener('animationend', () => {
            todos = todos.filter(t => t.id !== id);
            renderTodos();
            saveTodos();
        });
    } else {
        todos = todos.filter(t => t.id !== id);
        renderTodos();
        saveTodos();
    }
}

// Feature 1: Render todos
function renderTodos() {
    const todoList = document.getElementById('todoList');
    let displayTodos = getFilteredTodos();

    // Apply sorting if enabled
    if (sortByDueDate) {
        displayTodos = sortTodosByDueDate(displayTodos);
    }

    todoList.innerHTML = '';

    displayTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        if (todo.completed) li.classList.add('completed');
        if (todo.id === newlyAddedId) li.classList.add('todo-item-new');

        const dueDateHtml = todo.dueDate ? `<span class="due-date">${formatDueDate(todo.dueDate)}</span>` : '';
        const priorityBadgeHtml = `<span class="priority-badge ${todo.priority || 'medium'}">${(todo.priority || 'medium').toUpperCase()}</span>`;

        li.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <div class="todo-content">
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <div class="todo-meta">
                    ${priorityBadgeHtml}
                    ${dueDateHtml}
                </div>
            </div>
            <button class="todo-delete">Delete</button>
        `;

        li.querySelector('.todo-checkbox').addEventListener('change', () => toggleTodo(todo.id));
        li.querySelector('.todo-delete').addEventListener('click', (e) => deleteTodo(todo.id, e));

        todoList.appendChild(li);
    });

    newlyAddedId = null;
}

// Feature 2: Filter todos based on current filter and priority filter
function getFilteredTodos() {
    let filtered = todos;

    // Apply status filter
    if (currentFilter === 'active') {
        filtered = filtered.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filtered = filtered.filter(t => t.completed);
    }

    // Apply priority filter
    if (currentPriorityFilter !== 'all') {
        filtered = filtered.filter(t => (t.priority || 'medium') === currentPriorityFilter);
    }

    return filtered;
}

// Feature 2: Set filter and update UI
function setFilter(filter) {
    currentFilter = filter;

    // Update button styling
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// Feature 3: Set priority filter and update UI
function setPriorityFilter(priority) {
    currentPriorityFilter = priority;

    // Update button styling
    const priorityButtons = document.querySelectorAll('.priority-filter-btn');
    priorityButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.priority === priority) {
            btn.classList.add('active');
        }
    });

    renderTodos();
}

// Helper: Format due date for display
function formatDueDate(dateString) {
    const date = parseISO(dateString);
    const now = new Date();

    // Display relative format for today/tomorrow
    if (isToday(date)) {
        return `Today at ${format(date, 'HH:mm')}`;
    }
    if (isTomorrow(date)) {
        return `Tomorrow at ${format(date, 'HH:mm')}`;
    }

    // Check if due date is in the past
    if (isBefore(date, now)) {
        return `Overdue: ${format(date, 'MMM d, yyyy')}`;
    }

    // Default format for future dates
    return format(date, 'MMM d, yyyy');
}

// Helper: Sort todos by due date (upcoming first, no due date last)
function sortTodosByDueDate(todosToSort) {
    return [...todosToSort].sort((a, b) => {
        // Todos with no due date go to the end
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;

        // Compare dates
        const dateA = parseISO(a.dueDate);
        const dateB = parseISO(b.dueDate);
        return dateA.getTime() - dateB.getTime();
    });
}

// Helper: Toggle sort by due date
function toggleSortByDueDate() {
    sortByDueDate = !sortByDueDate;
    const sortButton = document.getElementById('sortByDueDate');
    sortButton.classList.toggle('active', sortByDueDate);
    renderTodos();
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Theme management functions
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || DEFAULT_THEME;
    setTheme(savedTheme);
}

function setTheme(theme) {
    if (!THEMES.includes(theme)) {
        theme = DEFAULT_THEME;
    }

    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);

    // Update theme menu to show selected theme
    const themeOptions = document.querySelectorAll('.theme-option');
    themeOptions.forEach(option => {
        option.classList.remove('active');
        if (option.dataset.theme === theme) {
            option.classList.add('active');
        }
    });

    // Close theme menu after selection
    const themeMenu = document.getElementById('themeMenu');
    themeMenu.classList.remove('open');
}

function toggleThemeMenu() {
    const themeMenu = document.getElementById('themeMenu');
    themeMenu.classList.toggle('open');
}
