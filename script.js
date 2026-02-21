// =====================================================
//  script.js — To-Do List Logic
// =====================================================


// ---------- State ----------
// tasks: array of objects { id, text, done }
// loaded from localStorage so data survives page refresh
let tasks = JSON.parse(localStorage.getItem('tasks')) || [];
let currentFilter = 'all'; // tracks which filter tab is active


// ---------- DOM References ----------
// Grab all the HTML elements we need to interact with
const taskInput    = document.getElementById('task-input');
const addBtn       = document.getElementById('add-btn');
const taskList     = document.getElementById('task-list');
const taskCount    = document.getElementById('task-count');
const clearDoneBtn = document.getElementById('clear-done-btn');
const filterBtns   = document.querySelectorAll('.filter-btn');


// ---------- Save to LocalStorage ----------
// Call this after any change so data is always up to date
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}


// ---------- Add Task ----------
// Reads the input field, creates a new task object, and re-renders
function addTask() {
  const text = taskInput.value.trim();
  if (!text) return; // ignore empty input

  const newTask = {
    id: Date.now(), // unique ID based on current timestamp
    text: text,
    done: false
  };

  tasks.unshift(newTask); // add new task to the top of the list
  taskInput.value = '';   // clear the input field
  saveTasks();
  renderTasks();
}


// ---------- Toggle Task Done / Undone ----------
// Finds the task by ID and flips its done status
function toggleTask(id) {
  tasks = tasks.map(t =>
    t.id === id ? { ...t, done: !t.done } : t
  );
  saveTasks();
  renderTasks();
}


// ---------- Delete a Single Task ----------
// Removes the task with the matching ID from the array
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}


// ---------- Clear All Completed Tasks ----------
// Keeps only the tasks that are NOT done
function clearCompleted() {
  tasks = tasks.filter(t => !t.done);
  saveTasks();
  renderTasks();
}


// ---------- Render Tasks ----------
// Rebuilds the task list UI based on current tasks + active filter
function renderTasks() {

  // Apply the active filter
  let filtered = tasks;
  if (currentFilter === 'active') filtered = tasks.filter(t => !t.done);
  if (currentFilter === 'done')   filtered = tasks.filter(t =>  t.done);

  // Clear existing list items before re-drawing
  taskList.innerHTML = '';

  // If no tasks match, show an empty state message
  if (filtered.length === 0) {
    taskList.innerHTML = `<p class="empty-msg">No tasks here! ✨</p>`;
  }

  // Loop through filtered tasks and create HTML for each
  filtered.forEach(task => {
    const li = document.createElement('li');
    li.className = `task-item ${task.done ? 'done' : ''}`;

    li.innerHTML = `
      <input type="checkbox" class="task-checkbox" ${task.done ? 'checked' : ''}/>
      <span class="task-text">${escapeHTML(task.text)}</span>
      <button class="delete-btn" title="Delete">🗑</button>
    `;

    // Checkbox: toggle done state when clicked
    li.querySelector('.task-checkbox').addEventListener('change', () => toggleTask(task.id));

    // Delete button: remove this task
    li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));

    taskList.appendChild(li);
  });

  // Update the footer counter: shows how many tasks are still active
  const remaining = tasks.filter(t => !t.done).length;
  taskCount.textContent = `${remaining} task${remaining !== 1 ? 's' : ''} left`;
}


// ---------- Escape HTML ----------
// Prevents XSS attacks by encoding special characters in user input
function escapeHTML(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}


// ---------- Filter Button Clicks ----------
// Switches the active filter and re-renders the list
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Remove 'active' from all buttons, then add to the clicked one
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    currentFilter = btn.dataset.filter; // 'all', 'active', or 'done'
    renderTasks();
  });
});


// ---------- Event Listeners ----------

// Add button click
addBtn.addEventListener('click', addTask);

// Press Enter in the input field to add a task
taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') addTask();
});

// Clear completed button
clearDoneBtn.addEventListener('click', clearCompleted);


// ---------- Initial Render ----------
// Run once when the page loads to display any saved tasks
renderTasks();
