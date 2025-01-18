// API Configuration
const API_URL = 'http://localhost:5000/api';
const BASE_URL = API_URL.replace('/api', '');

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

function truncateText(text, maxLength) {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
}

// Stats Counter Function
function animateCounter(element, target) {
    let current = 0;
    const increment = target / 100;
    const duration = 2000;
    const stepTime = duration / (target / increment);

    const timer = setInterval(() => {
        current += increment;
        if (current >= target) {
            element.textContent = target.toLocaleString();
            clearInterval(timer);
        } else {
            element.textContent = Math.floor(current).toLocaleString();
        }
    }, stepTime);
}

function initializeStats() {
    // Sample stats - replace with actual API calls
    const stats = {
        blogs: 1500,
        authors: 500,
        readers: 25000,
        categories: 12
    };

    animateCounter(document.getElementById('blogCount'), stats.blogs);
    animateCounter(document.getElementById('authorCount'), stats.authors);
    animateCounter(document.getElementById('readerCount'), stats.readers);
    animateCounter(document.getElementById('categoryCount'), stats.categories);
}

// Slider Functions
function initializeSlider() {
    new Swiper('.hero-slider', {
        slidesPerView: 1,
        loop: true,
        effect: 'fade',
        speed: 1000,
        autoplay: {
            delay: 5000,
            disableOnInteraction: false,
        },
        pagination: {
            el: '.swiper-pagination',
            clickable: true,
            renderBullet: function (index, className) {
                return '<span class="' + className + '"></span>';
            }
        },
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
        on: {
            init: function () {
                const slides = document.querySelectorAll('.swiper-slide');
                slides.forEach(slide => {
                    slide.style.opacity = '0';
                    slide.style.transition = 'opacity 0.5s ease';
                });
            },
            slideChangeTransitionStart: function () {
                const activeSlide = this.slides[this.activeIndex];
                activeSlide.style.opacity = '1';
            }
        }
    });
}

function createSliderSlide(blog) {
    return `
        <div class="swiper-slide relative" style="background-image: url('${getImageUrl(blog.imageUrl)}')">
            <div class="absolute inset-0 bg-gradient-to-b from-black/30 to-black/70 z-10"></div>
            <div class="absolute bottom-0 left-0 right-0 p-8 text-white z-20">
                <div class="max-w-7xl mx-auto">
                    <div class="flex items-center mb-6 space-x-4">
                        <img src="${getImageUrl(blog.author.profileImage)}" 
                             alt="${blog.author.username}"
                             class="w-12 h-12 rounded-full border-2 border-white shadow-lg">
                        <div>
                            <p class="font-medium text-lg">${blog.author.username}</p>
                            <p class="text-sm opacity-75">${formatDate(blog.createdAt)}</p>
                        </div>
                    </div>
                    <h2 class="text-5xl font-bold mb-6 leading-tight animate-fade-in">${blog.title}</h2>
                    <p class="text-xl opacity-90 mb-8 line-clamp-2 max-w-3xl animate-fade-in">${blog.content}</p>
                    <a href="pages/blog-detail.html?id=${blog._id}" 
                       class="inline-flex items-center bg-white/20 backdrop-blur-sm px-8 py-4 rounded-full text-white hover:bg-white/30 transition-all transform hover:scale-105">
                        Read Full Story
                        <i class="fas fa-arrow-right ml-3"></i>
                    </a>
                </div>
            </div>
        </div>
    `;
}

// Blog Card Functions
function createBlogCard(blog) {
    return `
        <article class="bg-white rounded-xl shadow-sm overflow-hidden blog-card cursor-pointer group" 
                 onclick="window.location.href='pages/blog-detail.html?id=${blog._id}'">
            <div class="relative overflow-hidden">
                <img src="${getImageUrl(blog.imageUrl)}" alt="${blog.title}" 
                     class="w-full h-48 object-cover transform group-hover:scale-110 transition-transform duration-500">
                <div class="overlay absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div class="absolute top-4 right-4 bg-white/90 backdrop-blur-sm py-1 px-3 rounded-full text-sm text-gray-600 shadow-lg">
                    <i class="far fa-calendar-alt mr-2 text-blue-500"></i>${formatDate(blog.createdAt)}
                </div>
            </div>
            <div class="p-6">
                <div class="flex items-center mb-4">
                    <img src="${getImageUrl(blog.author.profileImage)}" alt="${blog.author.username}"
                         class="w-10 h-10 rounded-full border-2 border-blue-100">
                    <div class="ml-3">
                        <p class="font-medium text-gray-800">${blog.author.username}</p>
                        <p class="text-sm text-gray-500">Author</p>
                    </div>
                </div>
                <h3 class="text-xl font-bold text-gray-800 mb-2 group-hover:text-blue-600 transition-colors line-clamp-2">
                    ${blog.title}
                </h3>
                <p class="text-gray-600 mb-4 line-clamp-3">${truncateText(blog.content, 150)}</p>
                <div class="flex flex-wrap gap-2">
                    ${blog.tags.map(tag => `
                        <span class="bg-blue-50 text-blue-600 text-xs px-3 py-1 rounded-full flex items-center">
                            <i class="fas fa-tag mr-1"></i>${tag}
                        </span>
                    `).join('')}
                </div>
                <div class="mt-4 pt-4 border-t border-gray-100 flex justify-between items-center">
                    <span class="text-sm text-gray-500">
                        <i class="far fa-clock mr-1"></i>${formatDate(blog.createdAt)}
                    </span>
                    <span class="text-blue-600 text-sm font-medium group-hover:translate-x-2 transition-transform inline-flex items-center">
                        Read More
                        <i class="fas fa-arrow-right ml-1"></i>
                    </span>
                </div>
            </div>
        </article>
    `;
}

// Load Functions
let currentPage = 1;
const ITEMS_PER_PAGE = 6;

async function loadFeaturedBlogs() {
    try {
        const response = await fetch(`${API_URL}/blogs/featured`);
        if (!response.ok) throw new Error('Failed to load featured blogs');
        
        const blogs = await response.json();
        
        // Update slider
        const heroSlider = document.getElementById('heroSlider');
        heroSlider.innerHTML = blogs.slice(0, 5).map(blog => createSliderSlide(blog)).join('');
        initializeSlider();
        
        // Update featured section
        const featuredBlogs = document.getElementById('featuredBlogs');
        featuredBlogs.innerHTML = blogs.map(blog => createBlogCard(blog)).join('');
    } catch (error) {
        console.error('Error loading featured blogs:', error);
        showError('Failed to load featured blogs. Please try again later.');
    }
}

async function loadLatestBlogs(page = 1) {
    try {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        loadMoreBtn.disabled = true;
        loadMoreBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Loading...';
        
        const response = await fetch(`${API_URL}/blogs?page=${page}&limit=${ITEMS_PER_PAGE}`);
        if (!response.ok) throw new Error('Failed to load latest blogs');
        
        const data = await response.json();
        const latestBlogs = document.getElementById('latestBlogs');
        
        if (page === 1) {
            latestBlogs.innerHTML = '';
        }
        
        const blogCards = data.blogs.map(blog => createBlogCard(blog)).join('');
        latestBlogs.insertAdjacentHTML('beforeend', blogCards);
        
        // Update load more button
        if (data.currentPage >= data.totalPages) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'inline-flex';
            loadMoreBtn.disabled = false;
            loadMoreBtn.innerHTML = 'Load More <i class="fas fa-arrow-right ml-2"></i>';
        }
        
        currentPage = data.currentPage;
    } catch (error) {
        console.error('Error loading latest blogs:', error);
        showError('Failed to load latest blogs. Please try again later.');
    }
}

// Mobile Menu Functions
function setupMobileMenu() {
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');

    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#mobileMenu') && !e.target.closest('#mobileMenuBtn')) {
            mobileMenu.classList.add('hidden');
        }
    });
}

// Notification Functions
function showError(message) {
    const alert = document.createElement('div');
    alert.className = 'fixed bottom-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in flex items-center';
    alert.innerHTML = `
        <i class="fas fa-exclamation-circle mr-2"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(alert);
    
    setTimeout(() => {
        alert.remove();
    }, 3000);
}

// Scroll Animation
function handleScrollAnimation() {
    const elements = document.querySelectorAll('.feature-card, .testimonial-card, .blog-card');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, { threshold: 0.1 });

    elements.forEach(element => {
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = 'all 0.5s ease';
        observer.observe(element);
    });
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    loadFeaturedBlogs();
    loadLatestBlogs();
    setupMobileMenu();
    initializeStats();
    handleScrollAnimation();
    
    // Load more button
    document.getElementById('loadMoreBtn').addEventListener('click', () => {
        loadLatestBlogs(currentPage + 1);
    });
    
    // Newsletter form
    const newsletterForm = document.querySelector('footer form');
    newsletterForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = e.target.querySelector('input[type="email"]').value;
        // TODO: Implement newsletter subscription
        alert('Newsletter subscription will be implemented soon!');
    });
}); 