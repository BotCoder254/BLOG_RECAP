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

// Helper Functions
function getImageUrl(imageUrl) {
    if (!imageUrl) return '/uploads/profiles/default.png';
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${BASE_URL}${imageUrl}`;
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Profile Functions
async function loadProfile() {
    try {
        const response = await fetch(`${API_URL}/users/profile`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) throw new Error('Failed to load profile');
        
        const user = await response.json();
        displayProfile(user);
        loadUserBlogs();
    } catch (error) {
        showError(error.message);
    }
}

function displayProfile(user) {
    document.getElementById('profileImage').src = getImageUrl(user.profilePicture);
    document.getElementById('username').textContent = user.username;
    document.getElementById('email').textContent = user.email;
    document.getElementById('memberSince').textContent = formatDate(user.createdAt);
}

async function loadUserBlogs() {
    try {
        const response = await fetch(`${API_URL}/blogs/user`, {
            headers: {
                'Authorization': `Bearer ${getToken()}`
            }
        });

        if (!response.ok) throw new Error('Failed to load blogs');
        
        const data = await response.json();
        document.getElementById('totalBlogs').textContent = data.total || 0;
        displayRecentBlogs(data.blogs || []);
    } catch (error) {
        showError(error.message);
    }
}

function displayRecentBlogs(blogs) {
    const recentBlogsContainer = document.getElementById('recentBlogs');
    
    if (blogs.length === 0) {
        recentBlogsContainer.innerHTML = `
            <div class="text-center py-8 text-gray-500">
                <i class="fas fa-pen-fancy text-4xl mb-4"></i>
                <p>You haven't written any blogs yet.</p>
                <a href="dashboard.html" class="text-blue-500 hover:underline mt-2 inline-block">
                    Start Writing
                </a>
            </div>
        `;
        return;
    }

    recentBlogsContainer.innerHTML = blogs.map(blog => `
        <div class="flex items-start space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
            ${blog.imageUrl ? `
                <img src="${getImageUrl(blog.imageUrl)}" 
                     alt="${blog.title}" 
                     class="w-24 h-24 rounded-lg object-cover flex-shrink-0">
            ` : ''}
            <div class="flex-1">
                <h3 class="font-semibold text-gray-800 mb-1">${blog.title}</h3>
                <p class="text-gray-600 text-sm mb-2 line-clamp-2">${blog.content}</p>
                <div class="flex items-center justify-between">
                    <div class="flex items-center text-sm text-gray-500">
                        <i class="far fa-calendar-alt mr-2"></i>
                        ${formatDate(blog.createdAt)}
                    </div>
                    <a href="blog-detail.html?id=${blog._id}" 
                       class="text-blue-500 hover:text-blue-600 text-sm">
                        Read More
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

// Modal Functions
function showEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    const form = document.getElementById('editProfileForm');
    
    // Pre-fill form
    form.username.value = document.getElementById('username').textContent;
    form.email.value = document.getElementById('email').textContent;
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function hideEditProfileModal() {
    const modal = document.getElementById('editProfileModal');
    modal.classList.remove('flex');
    modal.classList.add('hidden');
}

function showChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function hideChangePasswordModal() {
    const modal = document.getElementById('changePasswordModal');
    modal.classList.remove('flex');
    modal.classList.add('hidden');
}

// Form Handlers
async function handleProfileUpdate(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        
        const response = await fetch(`${API_URL}/users/profile`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${getToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                username: formData.get('username'),
                email: formData.get('email')
            })
        });

        if (!response.ok) throw new Error('Failed to update profile');
        
        const user = await response.json();
        displayProfile(user);
        hideEditProfileModal();
        showSuccess('Profile updated successfully');
    } catch (error) {
        showError(error.message);
    }
}

async function handlePasswordChange(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    if (formData.get('newPassword') !== formData.get('confirmPassword')) {
        showError('New passwords do not match');
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/users/change-password`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${getToken()}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                currentPassword: formData.get('currentPassword'),
                newPassword: formData.get('newPassword')
            })
        });

        if (!response.ok) throw new Error('Failed to change password');
        
        hideChangePasswordModal();
        event.target.reset();
        showSuccess('Password changed successfully');
    } catch (error) {
        showError(error.message);
    }
}

async function handleImageUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    try {
        const formData = new FormData();
        formData.append('image', file);

        const response = await fetch(`${API_URL}/users/profile-image`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            },
            body: formData
        });

        if (!response.ok) throw new Error('Failed to upload image');
        
        const user = await response.json();
        document.getElementById('profileImage').src = getImageUrl(user.profilePicture);
        showSuccess('Profile image updated successfully');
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
    loadProfile();
    setupMobileMenu();
    
    // Form submissions
    document.getElementById('editProfileForm').addEventListener('submit', handleProfileUpdate);
    document.getElementById('changePasswordForm').addEventListener('submit', handlePasswordChange);
    
    // Image upload
    document.getElementById('imageUpload').addEventListener('change', handleImageUpload);
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = '../pages/login.html';
    });
}); 