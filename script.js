
let todoData = JSON.parse(localStorage.getItem('multiTodoApp')) || {
    currentList: 'General Tasks',
    lists: {
        'General Tasks': []
    }
};

let editIndex = null;

const listSelector = document.getElementById('listSelector');
const currentListTitle = document.getElementById('currentListTitle');
const taskCounter = document.getElementById('taskCounter');
const taskInput = document.getElementById('taskInput');
const addBtn = document.getElementById('addBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const taskList = document.getElementById('taskList');
const emptyMessage = document.getElementById('emptyMessage');


function saveData() {
    localStorage.setItem('multiTodoApp', JSON.stringify(todoData));
}

function createNewList() {
    const listName = prompt('Enter a name for your new Todo List (e.g., Work, Shopping):');
    if (!listName || listName.trim() === '') return;

    const cleanName = listName.trim();
    if (todoData.lists[cleanName]) {
        alert('A list with this name already exists!');
        return;
    }

    todoData.lists[cleanName] = [];
    todoData.currentList = cleanName;
    cancelEdit();
    saveData();
    renderApp();
}

function switchList() {
    todoData.currentList = listSelector.value;
    cancelEdit();
    saveData();
    renderApp();
}


function deleteCurrentList() {
    const listNames = Object.keys(todoData.lists);
    if (listNames.length <= 1) {
        alert('You must have at least one list. Use "Reset Current List" to clear tasks.');
        return;
    }

    if (confirm(`Are you sure you want to delete the entire "${todoData.currentList}" list?`)) {
        delete todoData.lists[todoData.currentList];
        todoData.currentList = Object.keys(todoData.lists)[0];
        cancelEdit();
        saveData();
        renderApp();
    }
}

function renderApp() {
   
    listSelector.innerHTML = '';
    Object.keys(todoData.lists).forEach(listName => {
        const option = document.createElement('option');
        option.value = listName;
        option.textContent = listName;
        if (listName === todoData.currentList) {
            option.selected = true;
        }
        listSelector.appendChild(option);
    });

    const currentTasks = todoData.lists[todoData.currentList] || [];
    currentListTitle.textContent = todoData.currentList;
    taskCounter.textContent = `${currentTasks.length} ${currentTasks.length === 1 ? 'Task' : 'Tasks'}`;

    taskList.innerHTML = '';
    if (currentTasks.length === 0) {
        emptyMessage.classList.remove('hidden');
    } else {
        emptyMessage.classList.add('hidden');
        currentTasks.forEach((taskObj, index) => {
            const li = document.createElement('li');
            if (taskObj.completed) li.classList.add('completed');

            li.innerHTML = `
                <div class="task-left">
                    <input type="checkbox" ${taskObj.completed ? 'checked' : ''} onchange="toggleComplete(${index})">
                    <span class="task-text">${escapeHTML(taskObj.text)}</span>
                </div>
                <div class="actions">
                    <button class="edit-btn" onclick="editTask(${index})">Edit</button>
                    <button class="delete-btn" onclick="deleteTask(${index})">Delete</button>
                </div>
            `;
            taskList.appendChild(li);
        });
    }
}

function addOrUpdateTask() {
    const text = taskInput.value.trim();
    if (text === '') {
        alert('Please enter a task first!');
        return;
    }

    const currentTasks = todoData.lists[todoData.currentList];

    if (editIndex !== null) {
       
        currentTasks[editIndex].text = text;
        cancelEdit();
    } else {
       
        currentTasks.push({
            text: text,
            completed: false
        });
        taskInput.value = '';
    }

    saveData();
    renderApp();
}

function toggleComplete(index) {
    const currentTasks = todoData.lists[todoData.currentList];
    currentTasks[index].completed = !currentTasks[index].completed;
    saveData();
    renderApp();
}

function editTask(index) {
    const currentTasks = todoData.lists[todoData.currentList];
    taskInput.value = currentTasks[index].text;
    taskInput.focus();
    editIndex = index;

    addBtn.textContent = 'Update Task';
    addBtn.classList.replace('btn-success', 'btn-primary');
    cancelEditBtn.classList.remove('hidden');
}

function cancelEdit() {
    editIndex = null;
    taskInput.value = '';
    addBtn.textContent = 'Add Task';
    addBtn.classList.replace('btn-primary', 'btn-success');
    cancelEditBtn.classList.add('hidden');
}

function deleteTask(index) {
    if (editIndex === index) cancelEdit();
    todoData.lists[todoData.currentList].splice(index, 1);
    saveData();
    renderApp();
}

function resetCurrentList() {
    const currentTasks = todoData.lists[todoData.currentList];
    if (currentTasks.length === 0) {
        alert('This list is already empty!');
        return;
    }

    if (confirm(`Clear all tasks from "${todoData.currentList}"?`)) {
        todoData.lists[todoData.currentList] = [];
        cancelEdit();
        saveData();
        renderApp();
    }
}

function resetAllApp() {
    if (confirm('This will delete ALL lists and tasks and start completely fresh. Continue?')) {
        todoData = {
            currentList: 'General Tasks',
            lists: {
                'General Tasks': []
            }
        };
        cancelEdit();
        saveData();
        renderApp();
    }
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
    }[tag]));
}

taskInput.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
        addOrUpdateTask();
    }
});

renderApp();