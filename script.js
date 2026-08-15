// Freedom List App — all data is stored locally in the browser (localStorage).
// No backend, no account, no configuration needed.

const STORAGE_KEY = 'freedomListData';

let appData = { lists: [] };
let currentListId = null;
let draggedElement = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    loadData();
    setupEventListeners();
    populateListDropdown();

    if (appData.lists.length > 0) {
        selectList(appData.lists[0].id);
    } else {
        showEmptyState();
    }
});

// Event Listeners Setup
function setupEventListeners() {
    // List management
    const addListBtn = document.getElementById('addListBtn');
    addListBtn.addEventListener('click', createNewList);

    const listDropdown = document.getElementById('listDropdown');
    listDropdown.addEventListener('change', handleListChange);

    const renameListBtn = document.getElementById('renameListBtn');
    renameListBtn.addEventListener('click', renameCurrentList);

    const deleteListBtn = document.getElementById('deleteListBtn');
    deleteListBtn.addEventListener('click', deleteCurrentList);

    // Backup / restore
    const exportBtn = document.getElementById('exportBtn');
    exportBtn.addEventListener('click', exportData);

    const importBtn = document.getElementById('importBtn');
    const importFileInput = document.getElementById('importFileInput');
    importBtn.addEventListener('click', () => importFileInput.click());
    importFileInput.addEventListener('change', importData);
}

// ============================================
// STORAGE FUNCTIONS
// ============================================

function loadData() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.lists)) {
                appData = parsed;
            }
        }
    } catch (error) {
        console.error('Could not read saved data:', error);
    }
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appData));
    } catch (error) {
        showError('Error saving data: ' + error.message);
    }
}

function generateId() {
    return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function getCurrentList() {
    return appData.lists.find(list => list.id === currentListId) || null;
}

// ============================================
// BACKUP / RESTORE FUNCTIONS
// ============================================

function exportData() {
    const blob = new Blob([JSON.stringify(appData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'freedom-list-backup.json';
    a.click();
    URL.revokeObjectURL(url);
}

function importData(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const parsed = JSON.parse(reader.result);
            if (!parsed || !Array.isArray(parsed.lists)) {
                throw new Error('Not a valid Freedom List backup file.');
            }
            if (!confirm('Importing will replace all current lists. Continue?')) {
                return;
            }
            appData = parsed;
            saveData();
            populateListDropdown();
            if (appData.lists.length > 0) {
                selectList(appData.lists[0].id);
            } else {
                currentListId = null;
                showEmptyState();
                hideListActions();
            }
        } catch (error) {
            showError('Error importing data: ' + error.message);
        } finally {
            e.target.value = '';
        }
    };
    reader.readAsText(file);
}

// ============================================
// LIST MANAGEMENT FUNCTIONS
// ============================================

function populateListDropdown() {
    const dropdown = document.getElementById('listDropdown');
    dropdown.innerHTML = '<option value="">Select a list...</option>';

    appData.lists.forEach(list => {
        const option = document.createElement('option');
        option.value = list.id;
        option.textContent = list.name;
        dropdown.appendChild(option);
    });
}

function selectList(listId) {
    currentListId = listId;
    document.getElementById('listDropdown').value = listId;
    renderListItems();
    showListActions();
}

function createNewList() {
    const listName = prompt('Enter a name for your new list:');

    if (!listName || listName.trim() === '') return;

    const newList = {
        id: generateId(),
        name: listName.trim(),
        items: []
    };

    appData.lists.push(newList);
    saveData();
    populateListDropdown();
    selectList(newList.id);
}

function handleListChange(e) {
    const listId = e.target.value;

    if (!listId) {
        currentListId = null;
        showEmptyState();
        hideListActions();
        return;
    }

    selectList(listId);
}

function renameCurrentList() {
    const list = getCurrentList();
    if (!list) return;

    const newName = prompt('Enter new name for this list:', list.name);

    if (!newName || newName.trim() === '' || newName === list.name) return;

    list.name = newName.trim();
    saveData();

    const dropdown = document.getElementById('listDropdown');
    dropdown.options[dropdown.selectedIndex].text = list.name;
}

function deleteCurrentList() {
    const list = getCurrentList();
    if (!list) return;

    if (!confirm(`Are you sure you want to delete "${list.name}" and all its items?`)) {
        return;
    }

    appData.lists = appData.lists.filter(l => l.id !== list.id);
    saveData();
    populateListDropdown();

    if (appData.lists.length > 0) {
        selectList(appData.lists[0].id);
    } else {
        currentListId = null;
        showEmptyState();
        hideListActions();
    }
}

function showListActions() {
    document.getElementById('listActions').style.display = 'flex';
}

function hideListActions() {
    document.getElementById('listActions').style.display = 'none';
}

// ============================================
// LIST ITEMS FUNCTIONS
// ============================================

function renderListItems() {
    const container = document.getElementById('listContainer');
    container.innerHTML = '';

    const list = getCurrentList();
    if (!list) {
        showEmptyState();
        return;
    }

    // Render existing items
    list.items.forEach((item, index) => {
        container.appendChild(createListItemElement(item, index));
    });

    // Always add an empty field at the bottom
    container.appendChild(createEmptyItemElement());
}

function createListItemElement(item, index) {
    const div = document.createElement('div');
    div.className = 'list-item';
    div.draggable = true;
    div.dataset.itemId = item.id;
    div.dataset.index = index;

    // Drag handle
    const dragHandle = document.createElement('span');
    dragHandle.className = 'drag-handle';
    dragHandle.innerHTML = '☰';

    // Input field
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'item-input';
    input.value = item.text;
    input.placeholder = 'Type here...';

    // Auto-save on input
    let saveTimeout;
    input.addEventListener('input', (e) => {
        clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            if (e.target.value.trim() === '') {
                // Delete item if emptied
                deleteItem(item.id);
            } else {
                // Update item
                updateItemText(item.id, e.target.value);
            }
        }, 500); // Debounce 500ms
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '✕';
    deleteBtn.addEventListener('click', () => {
        deleteItem(item.id);
    });

    // Drag events
    div.addEventListener('dragstart', handleDragStart);
    div.addEventListener('dragend', handleDragEnd);
    div.addEventListener('dragover', handleDragOver);
    div.addEventListener('drop', handleDrop);
    div.addEventListener('dragenter', handleDragEnter);
    div.addEventListener('dragleave', handleDragLeave);

    div.appendChild(dragHandle);
    div.appendChild(input);
    div.appendChild(deleteBtn);

    return div;
}

function createEmptyItemElement() {
    const div = document.createElement('div');
    div.className = 'list-item';

    const dragHandle = document.createElement('span');
    dragHandle.className = 'drag-handle';
    dragHandle.innerHTML = '☰';
    dragHandle.style.opacity = '0.3';

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'item-input empty-field';
    input.placeholder = 'Start typing to add a new item...';

    // Create new item when user types
    let createTimeout;
    input.addEventListener('input', (e) => {
        if (e.target.value.trim() !== '') {
            clearTimeout(createTimeout);
            createTimeout = setTimeout(() => {
                createNewItem(e.target.value);
                e.target.value = '';
            }, 500);
        }
    });

    div.appendChild(dragHandle);
    div.appendChild(input);

    return div;
}

function createNewItem(text) {
    const list = getCurrentList();
    if (!list || !text.trim()) return;

    list.items.push({
        id: generateId(),
        text: text.trim()
    });

    saveData();
    renderListItems();
}

function updateItemText(itemId, newText) {
    const list = getCurrentList();
    if (!list) return;

    const item = list.items.find(i => i.id === itemId);
    if (item) {
        item.text = newText;
        saveData();
    }
}

function deleteItem(itemId) {
    const list = getCurrentList();
    if (!list) return;

    list.items = list.items.filter(i => i.id !== itemId);
    saveData();
    renderListItems();
}

// ============================================
// DRAG AND DROP FUNCTIONS
// ============================================

function handleDragStart(e) {
    draggedElement = e.currentTarget;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
}

function handleDragEnd(e) {
    e.currentTarget.classList.remove('dragging');

    // Remove all drag-over classes
    document.querySelectorAll('.list-item').forEach(item => {
        item.classList.remove('drag-over');
    });

    draggedElement = null;
}

function handleDragOver(e) {
    if (e.preventDefault) {
        e.preventDefault();
    }
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(e) {
    const target = e.currentTarget;
    if (target !== draggedElement && target.classList.contains('list-item')) {
        target.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }
    e.preventDefault();

    const target = e.currentTarget;
    target.classList.remove('drag-over');

    if (draggedElement && target !== draggedElement && target.classList.contains('list-item')) {
        const draggedIndex = parseInt(draggedElement.dataset.index);
        const targetIndex = parseInt(target.dataset.index);
        const list = getCurrentList();

        if (list && !isNaN(draggedIndex) && !isNaN(targetIndex)) {
            // Reorder items array
            const [removed] = list.items.splice(draggedIndex, 1);
            list.items.splice(targetIndex, 0, removed);

            saveData();
            renderListItems();
        }
    }

    return false;
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

function showEmptyState() {
    const container = document.getElementById('listContainer');
    container.innerHTML = `
        <div class="empty-state">
            <p>Create a new list or select an existing one to get started!</p>
        </div>
    `;
}

function showError(message) {
    alert(message);
    console.error(message);
}
