// Dashboard JavaScript

let currentUser = null;
let currentUserId = null;
let userRole = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async () => {
    try {
        // Check session
        const sessionResponse = await fetch('/api/session');
        const session = await sessionResponse.json();
        
        if (!session.loggedIn) {
            window.location.href = '/';
            return;
        }
        
        // Get current user
        const userResponse = await fetch('/api/auth/current');
        const user = await userResponse.json();
        
        currentUser = user;
        currentUserId = user.id;
        userRole = user.role;
        
        // Update UI based on user role
        document.getElementById('userGreeting').textContent = `Welcome, ${user.username}!`;
        
        // Show admin menu if user is admin
        if (userRole === 'admin') {
            document.getElementById('adminMenuSection').style.display = 'block';
        }
        
        // Load categories
        await loadCategories();
        
        // Show home section by default
        showHome();
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        window.location.href = '/';
    }
});

// Navigation functions
function showSection(sectionId) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    document.getElementById(sectionId).classList.add('active');
    
    // Update nav buttons
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => btn.classList.remove('active'));
}

function showHome() {
    showSection('homeSection');
    setActiveNavBtn('home');
}

function showMyDocuments() {
    showSection('myDocumentsSection');
    setActiveNavBtn('my-documents');
    loadUserDocuments();
}

function showUploadDocument() {
    showSection('uploadSection');
    setActiveNavBtn('upload');
}

function showSettings() {
    showSection('settingsSection');
    setActiveNavBtn('settings');
    loadUserSettings();
}

function showAdminDashboard() {
    if (userRole !== 'admin') return;
    showSection('adminDashboardSection');
    setActiveNavBtn('admin-dashboard');
    loadAllUsers();
}

function showCategories() {
    if (userRole !== 'admin') return;
    showSection('categoriesSection');
    setActiveNavBtn('categories');
    loadCategoriesForAdmin();
}

function showAdminDocuments() {
    if (userRole !== 'admin') return;
    showSection('adminDocumentsSection');
    setActiveNavBtn('admin-documents');
    loadAllDocuments();
}

function setActiveNavBtn(sectionName) {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        if (btn.getAttribute('data-section') === sectionName) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// Load categories
async function loadCategories() {
    try {
        const response = await fetch('/api/user/categories');
        const categories = await response.json();
        
        const selects = ['category', 'adminCategory'];
        selects.forEach(selectId => {
            const select = document.getElementById(selectId);
            if (select) {
                select.innerHTML = '<option value="">Select a category...</option>';
                categories.forEach(cat => {
                    const option = document.createElement('option');
                    option.value = cat.id;
                    option.textContent = cat.name;
                    select.appendChild(option);
                });
            }
        });
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Load user's documents
async function loadUserDocuments() {
    try {
        const container = document.getElementById('documentsContainer');
        container.innerHTML = '<p>Loading documents...</p>';
        
        console.log('Starting fetch for documents...');
        
        // Add timeout to fetch
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
        
        const response = await fetch('/api/user/documents', {
            signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        console.log('Fetch completed with status:', response.status);
        
        if (!response.ok) {
            console.error('API error:', response.status, response.statusText);
            const errorData = await response.json();
            console.error('Error response:', errorData);
            container.innerHTML = `<p>Error: ${response.status} ${response.statusText} - ${errorData.error || ''}</p>`;
            return;
        }
        
        const documents = await response.json();
        console.log('Documents received:', documents);
        console.log('Documents type:', typeof documents);
        console.log('Is array?:', Array.isArray(documents));
        
        if (!Array.isArray(documents)) {
            console.error('Documents response is not an array:', documents);
            container.innerHTML = '<p>Error: Invalid response from server - received: ' + JSON.stringify(documents) + '</p>';
            return;
        }
        
        if (documents.length === 0) {
            container.innerHTML = '<p>No documents uploaded yet.</p>';
            return;
        }
        
        container.innerHTML = documents.map(doc => `
            <div class="document-item">
                <div class="document-info">
                    <div class="document-name">📄 ${escapeHtml(doc.original_filename)}</div>
                    <span class="document-category">Category: ${escapeHtml(doc.category_name || 'Unknown')}</span>
                    <span class="document-date">${new Date(doc.created_at).toLocaleDateString()}</span>
                </div>
                <div class="document-actions">
                    <button class="btn btn-primary" onclick="downloadDocument(${doc.id})">Download</button>
                    <button class="btn btn-danger" onclick="deleteDocument(${doc.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        if (error.name === 'AbortError') {
            console.error('Request timeout after 10 seconds');
            document.getElementById('documentsContainer').innerHTML = '<p>Error: Request timeout. Server may be unresponsive.</p>';
        } else {
            console.error('Error loading documents:', error);
            document.getElementById('documentsContainer').innerHTML = '<p>Error: ' + error.message + '</p>';
        }
    }
}

// Upload document
async function handleUploadDocument(e) {
    e.preventDefault();
    
    const categoryId = document.getElementById('category').value;
    const file = document.getElementById('documentFile').files[0];
    const messageDiv = document.getElementById('uploadMessage');
    
    if (!categoryId || !file) {
        messageDiv.textContent = 'Please select both category and file';
        messageDiv.className = 'message error';
        return;
    }
    
    const formData = new FormData();
    formData.append('categoryId', categoryId);
    formData.append('document', file);
    
    try {
        const response = await fetch('/api/user/upload', {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            messageDiv.textContent = 'Document uploaded successfully!';
            messageDiv.className = 'message success';
            document.getElementById('category').value = '';
            document.getElementById('documentFile').value = '';
            setTimeout(() => {
                messageDiv.className = 'message';
                messageDiv.textContent = '';
                showMyDocuments();
            }, 1500);
        } else {
            messageDiv.textContent = data.error || 'Upload failed';
            messageDiv.className = 'message error';
        }
    } catch (error) {
        messageDiv.textContent = 'Error: ' + error.message;
        messageDiv.className = 'message error';
    }
}

// Download document
async function downloadDocument(documentId) {
    try {
        window.location.href = `/api/user/download/${documentId}`;
    } catch (error) {
        alert('Error downloading document: ' + error.message);
    }
}

// Delete document
async function deleteDocument(documentId) {
    if (!confirm('Are you sure you want to delete this document?')) return;
    
    try {
        const response = await fetch(`/api/user/document/${documentId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Document deleted successfully');
            loadUserDocuments();
        } else {
            alert(data.error || 'Error deleting document');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Load user settings
async function loadUserSettings() {
    const settingsContent = document.getElementById('userSettingsContent');
    if (currentUser) {
        settingsContent.innerHTML = `
            <div id="userInfo">
                <div class="user-field">
                    <span class="user-field-label">Username:</span>
                    <span class="user-field-value">${escapeHtml(currentUser.username)}</span>
                </div>
                <div class="user-field">
                    <span class="user-field-label">Email:</span>
                    <span class="user-field-value">${escapeHtml(currentUser.email || 'Not set')}</span>
                </div>
                <div class="user-field">
                    <span class="user-field-label">Role:</span>
                    <span class="user-field-value">${currentUser.role === 'admin' ? 'Administrator' : 'User'}</span>
                </div>
                <div class="user-field">
                    <span class="user-field-label">Member Since:</span>
                    <span class="user-field-value">${new Date(currentUser.created_at).toLocaleDateString()}</span>
                </div>
            </div>
        `;
    }
}

// Admin functions
async function loadAllUsers() {
    try {
        const response = await fetch('/api/admin/users');
        const users = await response.json();
        
        const select = document.getElementById('usersList');
        select.innerHTML = '<option value="">Select a user...</option>';
        users.forEach(user => {
            const option = document.createElement('option');
            option.value = user.id;
            option.textContent = `${user.username} (${user.role})`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function loadUserDocumentsAdmin() {
    const userId = document.getElementById('usersList').value;
    
    if (!userId) {
        document.getElementById('userDocumentsSection').classList.remove('active');
        if (document.getElementById('userActionsSection')) {
            document.getElementById('userActionsSection').classList.add('active');
        }
        document.getElementById('userActions').innerHTML = '<p>Select a user first</p>';
        return;
    }
    
    // Show user actions
    try {
        const response = await fetch(`/api/admin/user/${userId}`);
        const user = await response.json();
        
        const actionsDiv = document.getElementById('userActions');
        actionsDiv.innerHTML = `
            <button class="btn btn-info" onclick="toggleUserDocumentsView(${userId})">View Documents</button>
            <button class="btn btn-success" onclick="makeUserAdmin(${userId})">Make Admin</button>
            <button class="btn btn-warning" onclick="removeUserAdmin(${userId})">Remove Admin</button>
            <button class="btn btn-danger" onclick="deleteUserAccount(${userId})">Delete User</button>
        `;
        
        // Show documents section
        showSection('userDocumentsSection');
        loadUserDocsForAdmin(userId);
    } catch (error) {
        console.error('Error loading user details:', error);
    }
}

function loadUserDocuments() {
    loadUserDocumentsAdmin();
}

async function loadUserDocsForAdmin(userId) {
    try {
        const response = await fetch(`/api/admin/user/${userId}/documents`);
        const documents = await response.json();
        const container = document.getElementById('userDocumentsContainer');
        
        if (documents.length === 0) {
            container.innerHTML = '<p>No documents for this user.</p>';
            return;
        }
        
        container.innerHTML = documents.map(doc => `
            <div class="document-item">
                <div class="document-info">
                    <div class="document-name">📄 ${escapeHtml(doc.original_filename)}</div>
                    <span class="document-category">Category: ${escapeHtml(doc.category_name)}</span>
                    <span class="document-date">${new Date(doc.created_at).toLocaleDateString()}</span>
                </div>
                <div class="document-actions">
                    <button class="btn btn-danger" onclick="adminDeleteDocument(${doc.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading user documents:', error);
    }
}

async function handleAdminUpload(e) {
    e.preventDefault();
    
    const userId = document.getElementById('usersList').value;
    const categoryId = document.getElementById('adminCategory').value;
    const file = document.getElementById('adminDocumentFile').files[0];
    const messageDiv = document.getElementById('adminUploadMessage');
    
    if (!categoryId || !file) {
        messageDiv.textContent = 'Please select both category and file';
        messageDiv.className = 'message error';
        return;
    }
    
    const formData = new FormData();
    formData.append('categoryId', categoryId);
    formData.append('document', file);
    
    try {
        const response = await fetch(`/api/admin/user/${userId}/upload`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            messageDiv.textContent = 'Document uploaded successfully!';
            messageDiv.className = 'message success';
            document.getElementById('adminCategory').value = '';
            document.getElementById('adminDocumentFile').value = '';
            setTimeout(() => {
                messageDiv.className = 'message';
                messageDiv.textContent = '';
            }, 3000);
            loadUserDocsForAdmin(userId);
        } else {
            messageDiv.textContent = data.error || 'Upload failed';
            messageDiv.className = 'message error';
        }
    } catch (error) {
        messageDiv.textContent = 'Error: ' + error.message;
        messageDiv.className = 'message error';
    }
}

async function makeUserAdmin(userId) {
    if (!confirm('Make this user an admin?')) return;
    
    try {
        const response = await fetch(`/api/admin/user/${userId}/make-admin`, {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('User is now an admin');
            loadAllUsers();
        } else {
            alert(data.error || 'Error updating user role');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function removeUserAdmin(userId) {
    if (!confirm('Remove admin privileges from this user?')) return;
    
    try {
        const response = await fetch(`/api/admin/user/${userId}/remove-admin`, {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('Admin privileges removed');
            loadAllUsers();
        } else {
            alert(data.error || 'Error updating user role');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function deleteUserAccount(userId) {
    if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;
    
    try {
        const response = await fetch(`/api/admin/user/${userId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            alert('User deleted successfully');
            loadAllUsers();
            document.getElementById('usersList').value = '';
            document.getElementById('userActions').innerHTML = '';
            document.getElementById('userDocumentsContainer').innerHTML = '<p>Select a user to view documents</p>';
        } else {
            alert(data.error || 'Error deleting user');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function adminDeleteDocument(documentId) {
    if (!confirm('Delete this document?')) return;
    
    try {
        const response = await fetch(`/api/admin/document/${documentId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            const userId = document.getElementById('usersList').value;
            loadUserDocsForAdmin(userId);
        } else {
            alert(data.error || 'Error deleting document');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Categories management
async function loadCategoriesForAdmin() {
    try {
        const response = await fetch('/api/admin/categories');
        const categories = await response.json();
        const container = document.getElementById('categoriesContainer');
        
        if (categories.length === 0) {
            container.innerHTML = '<p>No categories.</p>';
            return;
        }
        
        container.innerHTML = categories.map(cat => `
            <div class="category-item">
                <div>
                    <div class="category-name">${escapeHtml(cat.name)}</div>
                    <div class="category-description">${escapeHtml(cat.description || 'No description')}</div>
                </div>
                <div class="category-actions">
                    <button class="btn btn-danger" onclick="deleteCategory(${cat.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

async function handleCreateCategory(e) {
    e.preventDefault();
    
    const name = document.getElementById('categoryName').value;
    const description = document.getElementById('categoryDesc').value;
    const messageDiv = document.getElementById('categoryMessage');
    
    try {
        const response = await fetch('/api/admin/category', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, description })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            messageDiv.textContent = 'Category created successfully!';
            messageDiv.className = 'message success';
            document.getElementById('categoryName').value = '';
            document.getElementById('categoryDesc').value = '';
            setTimeout(() => {
                messageDiv.className = 'message';
                messageDiv.textContent = '';
            }, 3000);
            loadCategoriesForAdmin();
            loadCategories();
        } else {
            messageDiv.textContent = data.error || 'Error creating category';
            messageDiv.className = 'message error';
        }
    } catch (error) {
        messageDiv.textContent = 'Error: ' + error.message;
        messageDiv.className = 'message error';
    }
}

async function deleteCategory(categoryId) {
    if (!confirm('Delete this category? Documents in this category will need to be reassigned.')) return;
    
    try {
        const response = await fetch(`/api/admin/category/${categoryId}`, {
            method: 'DELETE'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            loadCategoriesForAdmin();
            loadCategories();
        } else {
            alert(data.error || 'Error deleting category');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Load all documents (admin view)
async function loadAllDocuments() {
    try {
        const response = await fetch('/api/admin/documents');
        const documents = await response.json();
        const container = document.getElementById('allDocumentsContainer');
        
        if (documents.length === 0) {
            container.innerHTML = '<p>No documents in the system.</p>';
            return;
        }
        
        container.innerHTML = documents.map(doc => `
            <div class="document-item">
                <div class="document-info">
                    <div class="document-name">📄 ${escapeHtml(doc.original_filename)}</div>
                    <span class="document-category">Category: ${escapeHtml(doc.category_name)}</span>
                    <span>Owner: ${escapeHtml(doc.owner)}</span>
                    <span class="document-date">${new Date(doc.created_at).toLocaleDateString()}</span>
                </div>
                <div class="document-actions">
                    <button class="btn btn-danger" onclick="adminDeleteDocument(${doc.id})">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading documents:', error);
    }
}

// Utility functions
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Logout
async function logout() {
    try {
        await fetch('/api/logout');
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/';
    }
}
