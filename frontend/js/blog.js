// ========== API Configuration ==========
const API_URL = 'http://localhost:5000/api';
const BASE_URL = API_URL.replace('/api', '');

// ========== Authentication Functions ==========

function getToken() {
    return localStorage.getItem('token');
}

function getUserId() {
    const token = getToken();
    if (!token) return null;
    
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.id;
    } catch (error) {
        console.error('Error decoding token:', error);
        return null;
    }
}

function checkAuth() {
    if (!getToken()) {
        window.location.href = '../pages/login.html';
    }
}

// ========== Helper Functions ==========

function getImageUrl(imageUrl) {
    if (!imageUrl) return '/uploads/profiles/default.png';
    if (imageUrl.startsWith('http')) return imageUrl;
    return `${BASE_URL}${imageUrl}`;
}

// ========== Event Listeners ==========

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadBlogs();
    setupEventListeners();
});

function setupEventListeners() {
    // Create blog button
    document.getElementById('createBlogBtn').addEventListener('click', () => {
        document.getElementById('createBlogModal').style.display = 'flex';
    });

    // Close modal button
    document.getElementById('closeModalBtn').addEventListener('click', () => {
        document.getElementById('createBlogModal').style.display = 'none';
    });

    // Create blog form submission
    document.getElementById('createBlogForm').addEventListener('submit', handleCreateBlog);

    // Logout button
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);

    // Setup mobile menu
    setupMobileMenu();
}

// ========== Mobile Menu Functions ==========

function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');

    mobileMenuBtn?.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    mobileLogoutBtn?.addEventListener('click', () => {
        localStorage.removeItem('token');
        window.location.href = '../pages/login.html';
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#mobileMenu') && !e.target.closest('#mobileMenuBtn')) {
            mobileMenu?.classList.add('hidden');
        }
    });
}

// ========== Blog Functions ==========

async function loadBlogs(page = 1) {
    try {
        const response = await fetch(`${API_URL}/blogs?page=${page}&limit=6`);
        const data = await response.json();

        displayBlogs(data.blogs);
        setupPagination(data.currentPage, data.totalPages);
    } catch (error) {
        console.error('Error loading blogs:', error);
        showError('Failed to load blogs');
    }
}

function displayBlogs(blogs) {
    const blogList = document.getElementById('blogList');
    blogList.innerHTML = '';

    blogs.forEach(blog => {
        const blogCard = createBlogCard(blog);
        blogList.appendChild(blogCard);
    });
}

function createBlogCard(blog) {
    const div = document.createElement('div');
    div.className = 'bg-white rounded-xl shadow-sm overflow-hidden blog-card animate-fade-in hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300';
    
    const currentUserId = getUserId();
    const isAuthor = blog.author._id === currentUserId;
    
    // Add click event to open blog detail
    div.addEventListener('click', (e) => {
        // Don't navigate if clicking edit or delete buttons
        if (e.target.closest('.blog-actions')) return;
        window.location.href = `blog-detail.html?id=${blog._id}`;
    });
    
    // Format date
    const date = new Date(blog.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });

    // Truncate content
    const truncatedContent = blog.content.length > 150 
        ? blog.content.substring(0, 150) + '...'
        : blog.content;
    
    div.innerHTML = `
        <div class="relative group">
            <img src="${getImageUrl(blog.imageUrl)}" alt="${blog.title}" 
                class="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-110">
            <div class="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-sm py-1 px-3 rounded-full text-sm text-gray-600 shadow-lg flex items-center">
                <i class="far fa-calendar-alt mr-2 text-blue-500"></i>${date}
            </div>
            ${isAuthor ? `
                <div class="blog-actions absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <button onclick="handleDeleteBlog('${blog._id}', event)" 
                        class="bg-red-500/90 backdrop-blur-sm text-white p-2 rounded-full hover:bg-red-600 transition-colors shadow-lg">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            ` : ''}
        </div>
        <div class="p-6">
            <div class="flex items-center mb-4 space-x-3">
                <div class="relative">
                    <img src="${getImageUrl(blog.author.profileImage)}" alt="${blog.author.username}"
                        class="w-12 h-12 rounded-full object-cover border-2 border-blue-100">
                    <div class="absolute -bottom-1 -right-1 bg-blue-500 text-white p-1 rounded-full text-xs">
                        <i class="fas fa-pen-fancy"></i>
                    </div>
                </div>
                <div>
                    <span class="font-medium text-gray-800 block">${blog.author.username}</span>
                    <span class="text-xs text-gray-500">Author</span>
                </div>
            </div>
            <h3 class="text-xl font-bold text-gray-800 mb-2 hover:text-blue-500 transition-colors line-clamp-2">${blog.title}</h3>
            <p class="text-gray-600 mb-4 text-sm leading-relaxed line-clamp-3">${truncatedContent}</p>
            <div class="flex items-center justify-between">
                <div class="flex flex-wrap gap-2">
                    ${blog.tags.map(tag => `
                        <span class="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full flex items-center">
                            <i class="fas fa-tag mr-1 text-blue-400"></i>${tag}
                        </span>
                    `).join('')}
                </div>
                <div class="flex items-center text-gray-500 text-sm">
                    <i class="fas fa-eye mr-1"></i>
                    <span>Read More</span>
                </div>
            </div>
        </div>
    `;
    
    return div;
}

async function handleCreateBlog(e) {
    e.preventDefault();
    
    try {
        const formData = new FormData(e.target);
        
        const response = await fetch(`${API_URL}/blogs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getToken()}`
            },
            body: formData
        });

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to create blog');
        }

        // Close modal and reset form
        document.getElementById('createBlogModal').style.display = 'none';
        e.target.reset();
        
        // Show success notification
        showSuccess('Blog created successfully');
        
        // Reload blogs to show new blog
        loadBlogs();
    } catch (error) {
        console.error('Error creating blog:', error);
        showError(error.message);
    }
}

async function handleDeleteBlog(blogId, event) {
    // Prevent event bubbling
    event?.preventDefault();
    event?.stopPropagation();

    if (!confirm('Are you sure you want to delete this blog?')) return;

    try {
        const token = getToken();
        if (!token) {
            throw new Error('You must be logged in to delete a blog');
        }

        const response = await fetch(`${API_URL}/blogs/${blogId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 403) {
            throw new Error('You are not authorized to delete this blog');
        }

        if (!response.ok) {
            const data = await response.json();
            throw new Error(data.message || 'Failed to delete blog');
        }

        showSuccess('Blog deleted successfully');
        await loadBlogs(); // Reload blogs after successful deletion
    } catch (error) {
        console.error('Error deleting blog:', error);
        showError(error.message);
    }
}

function handleLogout() {
    localStorage.removeItem('token');
    window.location.href = '../pages/login.html';
}

// ========== Pagination Functions ==========

function setupPagination(currentPage, totalPages) {
    const pagination = document.getElementById('pagination');
    pagination.innerHTML = '';

    // Previous button
    if (currentPage > 1) {
        const prevButton = createPaginationButton(currentPage - 1, 'Previous', 'fas fa-chevron-left');
        pagination.appendChild(prevButton);
    }

    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        const pageButton = createPaginationButton(i, i.toString());
        if (i === currentPage) {
            pageButton.classList.add('bg-blue-500', 'text-white');
        }
        pagination.appendChild(pageButton);
    }

    // Next button
    if (currentPage < totalPages) {
        const nextButton = createPaginationButton(currentPage + 1, 'Next', 'fas fa-chevron-right');
        pagination.appendChild(nextButton);
    }
}

function createPaginationButton(page, text, icon = null) {
    const button = document.createElement('button');
    button.className = 'px-4 py-2 rounded-full bg-white text-gray-700 hover:bg-blue-500 hover:text-white transition-colors';
    button.innerHTML = icon ? `<i class="${icon}"></i>` : text;
    button.addEventListener('click', () => loadBlogs(page));
    return button;
}

// ========== UI Helper Functions ==========

function showSuccess(message) {
    const alert = document.createElement('div');
    alert.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in z-50 flex items-center';
    alert.innerHTML = `
        <i class="fas fa-check-circle mr-2"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(alert);

    setTimeout(() => {
        alert.classList.add('opacity-0');
        setTimeout(() => alert.remove(), 300);
    }, 3000);
}

function showError(message) {
    const alert = document.createElement('div');
    alert.className = 'fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in z-50 flex items-center';
    alert.innerHTML = `
        <i class="fas fa-exclamation-circle mr-2"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(alert);

    setTimeout(() => {
        alert.classList.add('opacity-0');
        setTimeout(() => alert.remove(), 300);
    }, 3000);
} 