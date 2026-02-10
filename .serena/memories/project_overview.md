# AI-Empowered Development Course - TODO App

## Project Purpose
A Todo app demo for multi-agent parallel development. It's a simple web-based TODO application with add, toggle, and delete functionality, plus filtering capabilities (All, Active, Completed).

## Tech Stack
- **Frontend**: Vanilla JavaScript (ES6 modules), HTML5, CSS3
- **Build Tool**: Vite 7.3.1
- **Package Manager**: npm
- **Optional Dependency**: vibe-kanban-web-companion (0.0.5)
- **Dev Dependencies**: ESLint, Stylelint

## Code Structure
- `index.html` - HTML structure with input form, filter buttons, and todo list container
- `main.js` - Core application logic
  - Global state: `todos` array, `nextId` counter, `currentFilter` string
  - Features implemented:
    1. Add/toggle/delete todos (in-memory only)
    2. Filter todos (All/Active/Completed)
  - Key functions: `addTodo()`, `toggleTodo()`, `deleteTodo()`, `renderTodos()`, `setFilter()`
- `styles.css` - Styling
- `vite.config.js` - Build configuration

## Known Issue
**TODO items disappear on page refresh** - The application stores TODOs only in a client-side JavaScript array (`let todos = []`) with no persistence layer (localStorage, IndexedDB, or server-side storage).

## Running the App
- Development: `npm run dev`
- Build: `npm run build`
- Preview: `npm preview`
- Linting: `npm run lint`
