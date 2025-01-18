// API Configuration
const API_URL = 'http://localhost:5000/api';

// Check if user is already logged in
function checkLoggedIn() {
    const token = localStorage.getItem('token');
    if (token) {
        window.location.href = 'dashboard.html';
    }
}

// Form Submission Handler
async function handleLogin(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        const data = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Login failed');
        }

        const { token } = await response.json();
        localStorage.setItem('token', token);
        
        showSuccess('Login successful! Redirecting...');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } catch (error) {
        showError(error.message);
        // Add shake animation to form
        const form = document.getElementById('loginForm');
        form.classList.add('animate-shake');
        setTimeout(() => form.classList.remove('animate-shake'), 500);
    }
}

// Social Login Handlers (placeholders for now)
function handleGoogleLogin() {
    showError('Google login is not implemented yet');
}

function handleFacebookLogin() {
    showError('Facebook login is not implemented yet');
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
    checkLoggedIn();
    
    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Social login buttons
    const googleButton = document.querySelector('button:contains("Google")');
    const facebookButton = document.querySelector('button:contains("Facebook")');
    
    if (googleButton) googleButton.addEventListener('click', handleGoogleLogin);
    if (facebookButton) facebookButton.addEventListener('click', handleFacebookLogin);
}); 