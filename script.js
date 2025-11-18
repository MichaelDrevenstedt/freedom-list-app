// Initialize Supabase client
const { createClient } = supabase;
let supabaseClient;
let currentUser = null;
let currentListId = null;
let items = [];
let draggedElement = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', async () => {
    // Check if Supabase config is set
    if (!SUPABASE_CONFIG.url || SUPABASE_CONFIG.url === 'YOUR_SUPABASE_URL') {
        showError('Please configure your Supabase credentials in config.js');
        return;
    }

    // Initialize Supabase client
    supabaseClient = createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.anonKey);

    // Check for existing session
    const { data: { session } } = await supabaseClient.auth.getSession();

    if (session) {
        currentUser = session.user;
        await handleSuccessfulAuth();
    } else {
        showAuthModal();
    }

    // Set up auth state change listener
    supabaseClient.auth.onAuthStateChange(async (event, session) => {
        if (event === 'SIGNED_IN' && session) {
            currentUser = session.user;
            await handleSuccessfulAuth();
        } else if (event === 'SIGNED_OUT') {
            handleSignOut();
        }
    });

    // Set up event listeners
    setupEventListeners();
});

// Event Listeners Setup
function setupEventListeners() {
    // Auth form
    const authForm = document.getElementById('authForm');
    authForm.addEventListener('submit', handleAuthSubmit);

    // Auth toggle (switch between sign in and sign up)
    const authToggleBtn = document.getElementById('authToggleBtn');
    authToggleBtn.addEventListener('click', toggleAuthMode);

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    logoutBtn.addEventListener('click', handleLogout);

    // List management
    const addListBtn = document.getElementById('addListBtn');
    addListBtn.addEventListener('click', createNewList);

    const listDropdown = document.getElementById('listDropdown');
    listDropdown.addEventListener('change', handleListChange);

    const renameListBtn = document.getElementById('renameListBtn');
    renameListBtn.addEventListener('click', renameCurrentList);

    const deleteListBtn = document.getElementById('deleteListBtn');
    deleteListBtn.addEventListener('click', deleteCurrentList);
}

// ============================================
// AUTHENTICATION FUNCTIONS
// ============================================

let isSignUpMode = false;

function showAuthModal() {
    document.getElementById('authModal').style.display = 'flex';
    document.getElementById('appContainer').style.display = 'none';
}

function hideAuthModal() {
    document.getElementById('authModal').style.display = 'none';
    document.getElementById('appContainer').style.display = 'block';
}

function toggleAuthMode() {
    isSignUpMode = !isSignUpMode;
    const title = document.getElementById('authTitle');
    const submitBtn = document.getElementById('authSubmitBtn');
    const toggleText = document.getElementById('authToggleText');
    const toggleBtn = document.getElementById('authToggleBtn');

    if (isSignUpMode) {
        title.textContent = 'Create Your Account';
        submitBtn.textContent = 'Sign Up';
        toggleText.textContent = 'Already have an account?';
        toggleBtn.textContent = 'Sign In';
    } else {
        title.textContent = 'Welcome to Freedom List';
        submitBtn.textContent = 'Sign In';
        toggleText.textContent = "Don't have an account?";
        toggleBtn.textContent = 'Sign Up';
    }

    // Clear error
    hideAuthError();
}

async function handleAuthSubmit(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const submitBtn = document.getElementById('authSubmitBtn');

    // Disable button and show loading
    submitBtn.disabled = true;
    submitBtn.textContent = isSignUpMode ? 'Signing Up...' : 'Signing In...';

    try {
        let result;

        if (isSignUpMode) {
            result = await supabaseClient.auth.signUp({ email, password });

            if (result.error) throw result.error;

            if (result.data.user && result.data.user.identities?.length === 0) {
                showAuthError('This email is already registered. Please sign in instead.');
                toggleAuthMode();
            } else {
                showAuthError('Check your email for the confirmation link!', false);
            }
        } else {
            result = await supabaseClient.auth.signInWithPassword({ email, password });

            if (result.error) throw result.error;

            // Success handled by onAuthStateChange listener
        }
    } catch (error) {
        showAuthError(error.message);
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = isSignUpMode ? 'Sign Up' : 'Sign In';
    }
}

async function handleSuccessfulAuth() {
    hideAuthModal();
    document.getElementById('logoutBtn').style.display = 'block';
    await loadUserLists();
}

async function handleLogout() {
    await supabaseClient.auth.signOut();
}

function handleSignOut() {
    currentUser = null;
    currentListId = null;
    items = [];
    document.getElementById('logoutBtn').style.display = 'none';
    showAuthModal();
}

function showAuthError(message, isError = true) {
    const errorDiv = document.getElementById('authError');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
    errorDiv.style.background = isError ? '#fee2e2' : '#d1fae5';
    errorDiv.style.color = isError ? '#ef4444' : '#10b981';
}

function hideAuthError() {
    document.getElementById('authError').style.display = 'none';
}

// ============================================
// LIST MANAGEMENT FUNCTIONS
// ============================================

async function loadUserLists() {
    showLoading();

    try {
        const { data, error } = await supabaseClient
            .from('lists')
            .select('*')
            .eq('user_id', currentUser.id)
            .order('created_at', { ascending: true });

        if (error) throw error;

        const dropdown = document.getElementById('listDropdown');
        dropdown.innerHTML = '<option value="">Select a list...</option>';

        if (data && data.length > 0) {
            data.forEach(list => {
                const option = document.createElement('option');
                option.value = list.id;
                option.textContent = list.name;
                dropdown.appendChild(option);
            });

            // Auto-select first list
            currentListId = data[0].id;
            dropdown.value = currentListId;
            await loadListItems(currentListId);
            showListActions();
        } else {
            // No lists yet, show empty state
            showEmptyState();
        }
    } catch (error) {
        showError('Error loading lists: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function createNewList() {
    const listName = prompt('Enter a name for your new list:');

    if (!listName || listName.trim() === '') return;

    showLoading();

    try {
        const { data, error } = await supabaseClient
            .from('lists')
            .insert([
                {
                    name: listName.trim(),
                    user_id: currentUser.id
                }
            ])
            .select()
            .single();

        if (error) throw error;

        // Reload lists and select the new one
        await loadUserLists();
        document.getElementById('listDropdown').value = data.id;
        currentListId = data.id;
        await loadListItems(data.id);
        showListActions();
    } catch (error) {
        showError('Error creating list: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function handleListChange(e) {
    const listId = e.target.value;

    if (!listId) {
        showEmptyState();
        hideListActions();
        return;
    }

    currentListId = listId;
    await loadListItems(listId);
    showListActions();
}

async function renameCurrentList() {
    if (!currentListId) return;

    const dropdown = document.getElementById('listDropdown');
    const currentName = dropdown.options[dropdown.selectedIndex].text;
    const newName = prompt('Enter new name for this list:', currentName);

    if (!newName || newName.trim() === '' || newName === currentName) return;

    showLoading();

    try {
        const { error } = await supabaseClient
            .from('lists')
            .update({ name: newName.trim() })
            .eq('id', currentListId)
            .eq('user_id', currentUser.id);

        if (error) throw error;

        // Update dropdown
        dropdown.options[dropdown.selectedIndex].text = newName.trim();
    } catch (error) {
        showError('Error renaming list: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function deleteCurrentList() {
    if (!currentListId) return;

    const dropdown = document.getElementById('listDropdown');
    const listName = dropdown.options[dropdown.selectedIndex].text;

    if (!confirm(`Are you sure you want to delete "${listName}" and all its items?`)) {
        return;
    }

    showLoading();

    try {
        // Delete all items in the list first
        await supabaseClient
            .from('items')
            .delete()
            .eq('list_id', currentListId)
            .eq('user_id', currentUser.id);

        // Delete the list
        const { error } = await supabaseClient
            .from('lists')
            .delete()
            .eq('id', currentListId)
            .eq('user_id', currentUser.id);

        if (error) throw error;

        currentListId = null;
        await loadUserLists();
    } catch (error) {
        showError('Error deleting list: ' + error.message);
    } finally {
        hideLoading();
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

async function loadListItems(listId) {
    showLoading();

    try {
        const { data, error } = await supabaseClient
            .from('items')
            .select('*')
            .eq('list_id', listId)
            .eq('user_id', currentUser.id)
            .order('position', { ascending: true });

        if (error) throw error;

        items = data || [];
        renderListItems();
    } catch (error) {
        showError('Error loading items: ' + error.message);
    } finally {
        hideLoading();
    }
}

function renderListItems() {
    const container = document.getElementById('listContainer');
    container.innerHTML = '';

    // Render existing items
    items.forEach((item, index) => {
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
        saveTimeout = setTimeout(async () => {
            if (e.target.value.trim() === '') {
                // Delete item if emptied
                await deleteItem(item.id);
            } else {
                // Update item
                await updateItemText(item.id, e.target.value);
            }
        }, 500); // Debounce 500ms
    });

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerHTML = '✕';
    deleteBtn.addEventListener('click', async () => {
        await deleteItem(item.id);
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
    input.addEventListener('input', async (e) => {
        if (e.target.value.trim() !== '') {
            clearTimeout(createTimeout);
            createTimeout = setTimeout(async () => {
                await createNewItem(e.target.value);
                e.target.value = '';
            }, 500);
        }
    });

    div.appendChild(dragHandle);
    div.appendChild(input);

    return div;
}

async function createNewItem(text) {
    if (!currentListId || !text.trim()) return;

    try {
        const position = items.length;

        const { data, error } = await supabaseClient
            .from('items')
            .insert([
                {
                    list_id: currentListId,
                    user_id: currentUser.id,
                    text: text.trim(),
                    position: position
                }
            ])
            .select()
            .single();

        if (error) throw error;

        items.push(data);
        renderListItems();
    } catch (error) {
        showError('Error creating item: ' + error.message);
    }
}

async function updateItemText(itemId, newText) {
    try {
        const { error } = await supabaseClient
            .from('items')
            .update({ text: newText })
            .eq('id', itemId)
            .eq('user_id', currentUser.id);

        if (error) throw error;

        // Update local items array
        const item = items.find(i => i.id === itemId);
        if (item) item.text = newText;
    } catch (error) {
        showError('Error updating item: ' + error.message);
    }
}

async function deleteItem(itemId) {
    try {
        const { error } = await supabaseClient
            .from('items')
            .delete()
            .eq('id', itemId)
            .eq('user_id', currentUser.id);

        if (error) throw error;

        // Remove from local array and re-render
        items = items.filter(i => i.id !== itemId);
        await reorderItems();
        renderListItems();
    } catch (error) {
        showError('Error deleting item: ' + error.message);
    }
}

async function reorderItems() {
    // Update positions in database
    const updates = items.map((item, index) => {
        item.position = index;
        return supabaseClient
            .from('items')
            .update({ position: index })
            .eq('id', item.id)
            .eq('user_id', currentUser.id);
    });

    try {
        await Promise.all(updates);
    } catch (error) {
        showError('Error reordering items: ' + error.message);
    }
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

async function handleDrop(e) {
    if (e.stopPropagation) {
        e.stopPropagation();
    }
    e.preventDefault();

    const target = e.currentTarget;
    target.classList.remove('drag-over');

    if (draggedElement && target !== draggedElement && target.classList.contains('list-item')) {
        const draggedIndex = parseInt(draggedElement.dataset.index);
        const targetIndex = parseInt(target.dataset.index);

        if (!isNaN(draggedIndex) && !isNaN(targetIndex)) {
            // Reorder items array
            const [removed] = items.splice(draggedIndex, 1);
            items.splice(targetIndex, 0, removed);

            // Update positions and re-render
            await reorderItems();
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

function showLoading() {
    document.getElementById('loadingIndicator').style.display = 'block';
}

function hideLoading() {
    document.getElementById('loadingIndicator').style.display = 'none';
}

function showError(message) {
    alert(message);
    console.error(message);
}
