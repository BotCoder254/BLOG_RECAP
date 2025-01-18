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
async function handleSignup(event) {
    event.preventDefault();
    
    try {
        const formData = new FormData(event.target);
        
        // Validate passwords match
        if (formData.get('password') !== formData.get('confirmPassword')) {
            throw new Error('Passwords do not match');
        }

        const data = {
            username: formData.get('username'),
            email: formData.get('email'),
            password: formData.get('password')
        };

        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Registration failed');
        }

        const { token } = await response.json();
        localStorage.setItem('token', token);
        
        showSuccess('Account created successfully! Redirecting...');
        setTimeout(() => {
            window.location.href = 'dashboard.html';
        }, 1500);
    } catch (error) {
        showError(error.message);
        // Add shake animation to form
        const form = document.getElementById('signupForm');
        form.classList.add('animate-shake');
        setTimeout(() => form.classList.remove('animate-shake'), 500);
    }
}

// Social Signup Handlers (placeholders for now)
function handleGoogleSignup() {
    showError('Google signup is not implemented yet');
}

function handleFacebookSignup() {
    showError('Facebook signup is not implemented yet');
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
    
    // Signup form submission
    document.getElementById('signupForm').addEventListener('submit', handleSignup);
    
    // Social signup buttons
    const googleButton = document.querySelector('button:contains("Google")');
    const facebookButton = document.querySelector('button:contains("Facebook")');
    
    if (googleButton) googleButton.addEventListener('click', handleGoogleSignup);
    if (facebookButton) facebookButton.addEventListener('click', handleFacebookSignup);
}); 