import { VibeKanbanWebCompanion } from 'vibe-kanban-web-companion';

// Todos array (Feature 1)
let todos = [];
let nextId = 1;

// Current filter (Feature 2)
let currentFilter = 'all';

// Keyboard shortcuts state
let selectedTodoIndex = -1;
let isKeyboardMode = false;

document.addEventListener('DOMContentLoaded', () => {
    init();
    initVibeKanban();
});

function init() {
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

    // Wire up keyboard shortcuts
    document.addEventListener('keydown', handleKeyDown);

    // Track mouse/keyboard mode
    document.addEventListener('click', () => {
        isKeyboardMode = false;
    });

    renderTodos();
}

function initVibeKanban() {
    const companion = new VibeKanbanWebCompanion();
    companion.render(document.body);
}

// Feature 1: Add, toggle, delete todos
function addTodo() {
    const input = document.getElementById('todoInput');
    const text = input.value.trim();

    if (text === '') return;

    todos.push({
        id: nextId++,
        text: text,
        completed: false
    });

    input.value = '';
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        renderTodos();
    }
}

function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    renderTodos();
}

// Feature 1: Render todos
function renderTodos() {
    const todoList = document.getElementById('todoList');
    const filteredTodos = getFilteredTodos();

    todoList.innerHTML = '';

    // Clamp selectedTodoIndex to valid range
    if (selectedTodoIndex >= filteredTodos.length) {
        selectedTodoIndex = filteredTodos.length - 1;
    }

    filteredTodos.forEach((todo, index) => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.dataset.todoId = todo.id;
        if (todo.completed) li.classList.add('completed');

        // Add keyboard focus styling
        if (isKeyboardMode && index === selectedTodoIndex) {
            li.classList.add('keyboard-focused');
        }

        li.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="todo-delete">Delete</button>
        `;

        li.querySelector('.todo-checkbox').addEventListener('change', () => toggleTodo(todo.id));
        li.querySelector('.todo-delete').addEventListener('click', () => deleteTodo(todo.id));

        todoList.appendChild(li);
    });
}

// Feature 2: Filter todos based on current filter
function getFilteredTodos() {
    if (currentFilter === 'active') {
        return todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        return todos.filter(t => t.completed);
    }
    return todos; // 'all'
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

// Keyboard shortcuts handler
function handleKeyDown(e) {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const isCtrlOrCmd = isMac ? e.metaKey : e.ctrlKey;
    const todoInput = document.getElementById('todoInput');
    const isInInput = document.activeElement === todoInput;

    // Ctrl/Cmd + N: Focus input and clear it
    if (isCtrlOrCmd && e.key.toLowerCase() === 'n') {
        e.preventDefault();
        isKeyboardMode = true;
        todoInput.value = '';
        todoInput.focus();
        todoInput.select();
        return;
    }

    // Escape: Clear input or clear selection
    if (e.key === 'Escape') {
        if (isInInput && todoInput.value) {
            e.preventDefault();
            todoInput.value = '';
            return;
        }
        // Clear keyboard selection
        if (selectedTodoIndex >= 0) {
            e.preventDefault();
            selectedTodoIndex = -1;
            isKeyboardMode = false;
            renderTodos();
            return;
        }
    }

    // Arrow keys: Navigate todos (skip if in input)
    if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && !isInInput) {
        e.preventDefault();
        isKeyboardMode = true;
        const filteredTodos = getFilteredTodos();
        if (filteredTodos.length === 0) return;

        if (selectedTodoIndex < 0) {
            selectedTodoIndex = 0;
        } else if (e.key === 'ArrowUp') {
            selectedTodoIndex = Math.max(0, selectedTodoIndex - 1);
        } else {
            selectedTodoIndex = Math.min(filteredTodos.length - 1, selectedTodoIndex + 1);
        }
        renderTodos();
        return;
    }

    // Arrow Left/Right: Toggle completion of selected todo
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !isInInput && selectedTodoIndex >= 0) {
        e.preventDefault();
        const filteredTodos = getFilteredTodos();
        if (filteredTodos[selectedTodoIndex]) {
            toggleTodo(filteredTodos[selectedTodoIndex].id);
        }
        return;
    }

    // Delete: Delete selected todo with confirmation
    if (e.key === 'Delete' && !isInInput && selectedTodoIndex >= 0) {
        e.preventDefault();
        const filteredTodos = getFilteredTodos();
        const todo = filteredTodos[selectedTodoIndex];
        if (todo && confirm('Delete this todo?')) {
            deleteTodo(todo.id);
        }
        return;
    }
}

// Utility function to escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
