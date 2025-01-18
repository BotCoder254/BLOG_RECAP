// The base URL where our backend API is running
const API_URL = 'http://localhost:5000/api';

// ========== Animation Functions ==========

// This function shows error messages with a shake animation
function showError(message) {
    // Find the error message div in our HTML
    const errorDiv = document.getElementById('errorMessage');
    
    // Set the error message text
    errorDiv.textContent = message;
    
    // Make the error message visible by removing 'hidden' class
    errorDiv.classList.remove('hidden');
    
    // Add the shake animation
    errorDiv.classList.add('animate-shake');
    
    // Remove the shake animation after it finishes (0.5 seconds)
    setTimeout(() => {
        errorDiv.classList.remove('animate-shake');
    }, 500);
}

// This function hides the error message
function hideError() {
    const errorDiv = document.getElementById('errorMessage');
    errorDiv.classList.add('hidden');
    errorDiv.textContent = '';
}

// ========== Login Form Handling ==========

// Check if we're on the login page (if loginForm exists)
if (document.getElementById('loginForm')) {
    // Get the login form
    const loginForm = document.getElementById('loginForm');
    
    // Listen for when the form is submitted
    loginForm.addEventListener('submit', async (e) => {
        // Prevent the form from submitting normally
        e.preventDefault();
        
        // Hide any existing error messages
        hideError();

        // Get the email and password that user typed
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            // Send a login request to our backend
            const response = await fetch(`${API_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            // Get the response data
            const data = await response.json();

            // If login failed, show error message
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            // If login successful, save token and go to dashboard
            localStorage.setItem('token', data.token);
            window.location.href = '../pages/dashboard.html';

        } catch (error) {
            // If anything goes wrong, show the error message
            showError(error.message);
        }
    });
}

// ========== Signup Form Handling ==========

// Check if we're on the signup page (if signupForm exists)
if (document.getElementById('signupForm')) {
    // Get the signup form
    const signupForm = document.getElementById('signupForm');
    
    // Listen for when the form is submitted
    signupForm.addEventListener('submit', async (e) => {
        // Prevent the form from submitting normally
        e.preventDefault();
        
        // Hide any existing error messages
        hideError();

        // Get all the information user typed
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            // Send a signup request to our backend
            const response = await fetch(`${API_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });

            // Get the response data
            const data = await response.json();

            // If signup failed, show error message
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            // If signup successful, save token and go to dashboard
            localStorage.setItem('token', data.token);
            window.location.href = '../pages/dashboard.html';

        } catch (error) {
            // If anything goes wrong, show the error message
            showError(error.message);
        }
    });
} 