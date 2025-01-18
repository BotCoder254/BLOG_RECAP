// API Configuration
const API_URL = 'http://localhost:5000/api';
const BASE_URL = API_URL.replace('/api', '');

// Authentication Functions
function getToken() {
    return localStorage.getItem('token');
}

function checkAuth() {
    if (!getToken()) {
        window.location.href = '../pages/login.html';
    }
}

// URL Parameter Functions
function getBlogId() {
    const params = new URLSearchParams(window.location.search);
    return params.get('id');
}

function getUserId() {
    const token = getToken();
    if (!token) return null;
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.id;
}

// Page Load Functions
async function loadBlogDetail() {
    try {
        const blogId = getBlogId();
        if (!blogId) {
            showError('Blog ID not found');
            return;
        }

        const response = await fetch(`${API_URL}/blogs/${blogId}`);
        if (!response.ok) throw new Error('Failed to fetch blog');
        
        const blog = await response.json();
        displayBlogDetail(blog);
    } catch (error) {
        showError(error.message);
    }
}

// Mobile Menu Functions
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    mobileLogoutBtn.addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = '../pages/login.html';
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#mobileMenu') && !e.target.closest('#mobileMenuBtn')) {
            mobileMenu.classList.add('hidden');
        }
    });
}

function getProfileImageUrl(user) {
    if (!user) return '/uploads/profiles/default.png';
    const profilePicture = user.profilePicture || user.profileImage;
    if (!profilePicture) return '/uploads/profiles/default.png';
    if (profilePicture.startsWith('http')) return profilePicture;
    return `${BASE_URL}${profilePicture}`;
}

function getBlogImageUrl(imageUrl) {
    if (!imageUrl) return null;
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${BASE_URL}${imageUrl}`;
}

function displayBlogDetail(blog) {
    const userId = getUserId();
    const isAuthor = userId === blog.author._id;
    const formattedDate = new Date(blog.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    const blogDetailElement = document.getElementById('blogDetail');
    blogDetailElement.innerHTML = `
        <div class="relative">
            ${blog.imageUrl ? `
                <img src="${getBlogImageUrl(blog.imageUrl)}" 
                     alt="${blog.title}" 
                     class="w-full h-96 object-cover">
            ` : ''}
            <div class="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-black/50 to-transparent"></div>
            <div class="absolute top-4 right-4 flex space-x-2">
                ${isAuthor ? `
                    <button onclick="showEditModal()" class="px-4 py-2 bg-white/90 text-gray-700 rounded-full hover:bg-white transition-all duration-300">
                        <i class="fas fa-edit mr-2"></i>Edit
                    </button>
                    <button onclick="handleDeleteBlog()" class="px-4 py-2 bg-red-500/90 text-white rounded-full hover:bg-red-500 transition-all duration-300">
                        <i class="fas fa-trash-alt mr-2"></i>Delete
                    </button>
                ` : ''}
            </div>
        </div>
        <div class="p-8">
            <h1 class="text-4xl font-bold text-gray-800 mb-4">${blog.title}</h1>
            <div class="flex items-center space-x-4 mb-6">
                <div class="flex items-center">
                    <img src="${getProfileImageUrl(blog.author)}" 
                         alt="${blog.author.username}"
                         class="w-10 h-10 rounded-full object-cover border-2 border-blue-500">
                    <div class="ml-3">
                        <p class="font-semibold text-gray-800">${blog.author.username}</p>
                        <p class="text-sm text-gray-500">${formattedDate}</p>
                    </div>
                </div>
                <div class="flex items-center space-x-2">
                    ${blog.tags.map(tag => `
                        <span class="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm">
                            <i class="fas fa-tag mr-1"></i>${tag}
                        </span>
                    `).join('')}
                </div>
            </div>
            <div class="prose max-w-none blog-content">
                ${blog.content.split('\n').map(paragraph => 
                    paragraph ? `<p>${paragraph}</p>` : ''
                ).join('')}
            </div>
        </div>
    `;

    // Store blog data for edit form
    window.currentBlog = blog;
}

// Edit Modal Functions
function showEditModal() {
    const modal = document.getElementById('editModal');
    const form = document.getElementById('editForm');
    
    // Populate form with current blog data
    form.title.value = currentBlog.title;
    form.content.value = currentBlog.content;
    form.tags.value = currentBlog.tags.join(', ');
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function hideEditModal() {
    const modal = document.getElementById('editModal');
    modal.classList.remove('flex');
    modal.classList.add('hidden');
}

// Form Submission Handlers
async function handleEditSubmit(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const blogId = getBlogId();
        
        const response = await fetch(`${API_URL}/blogs/${blogId}`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            },
            body: formData
        });

        if (!response.ok) throw new Error('Failed to update blog');
        
        const updatedBlog = await response.json();
        displayBlogDetail(updatedBlog);
        hideEditModal();
        showSuccess('Blog updated successfully');
    } catch (error) {
        showError(error.message);
    }
}

async function handleDeleteBlog() {
    if (!confirm('Are you sure you want to delete this blog?')) return;
    
    try {
        const blogId = getBlogId();
        const response = await fetch(`${API_URL}/blogs/${blogId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) throw new Error('Failed to delete blog');
        
        showSuccess('Blog deleted successfully');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } catch (error) {
        showError(error.message);
    }
}

// Notification Functions
function showSuccess(message) {
    const alert = document.getElementById('successAlert');
    const messageElement = document.getElementById('successMessage');
    messageElement.textContent = message;
    
    alert.classList.remove('hidden');
    setTimeout(() => {
        alert.classList.add('hidden');
    }, 3000);
}

function showError(message) {
    const alert = document.getElementById('errorAlert');
    const messageElement = document.getElementById('errorMessage');
    messageElement.textContent = message;
    
    alert.classList.remove('hidden');
    setTimeout(() => {
        alert.classList.add('hidden');
    }, 3000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadBlogDetail();
    setupMobileMenu();
    
    document.getElementById('editForm').addEventListener('submit', handleEditSubmit);
    document.getElementById('closeEditBtn').addEventListener('click', hideEditModal);
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = '../pages/login.html';
    });
}); 