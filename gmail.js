// Simulated database of existing usernames
const existingUsernames = [
    'john.doe',
    'jane.smith',
    'test.user',
    'admin',
    'google',
    'support'
];

// Store registered users
let registeredUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];

// Form elements
const form = document.getElementById('registrationForm');
const successScreen = document.getElementById('successScreen');

// Input elements
const firstNameInput = document.getElementById('firstName');
const lastNameInput = document.getElementById('lastName');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const confirmPasswordInput = document.getElementById('confirmPassword');
const phoneInput = document.getElementById('phone');
const recoveryEmailInput = document.getElementById('recoveryEmail');
const monthSelect = document.getElementById('month');
const dayInput = document.getElementById('day');
const yearInput = document.getElementById('year');
const genderSelect = document.getElementById('gender');

// Error message elements
const firstNameError = document.getElementById('firstNameError');
const lastNameError = document.getElementById('lastNameError');
const usernameError = document.getElementById('usernameError');
const usernameSuccess = document.getElementById('usernameSuccess');
const passwordError = document.getElementById('passwordError');
const confirmPasswordError = document.getElementById('confirmPasswordError');
const phoneError = document.getElementById('phoneError');
const recoveryEmailError = document.getElementById('recoveryEmailError');
const dobError = document.getElementById('dobError');
const genderError = document.getElementById('genderError');

// Validation state
let validationState = {
    firstName: false,
    lastName: false,
    username: false,
    password: false,
    confirmPassword: false,
    phone: false,
    recoveryEmail: true, // Optional field
    dob: false,
    gender: false
};

// Event Listeners
firstNameInput.addEventListener('input', validateFirstName);
firstNameInput.addEventListener('blur', validateFirstName);

lastNameInput.addEventListener('input', validateLastName);
lastNameInput.addEventListener('blur', validateLastName);

usernameInput.addEventListener('input', debounce(validateUsername, 500));
usernameInput.addEventListener('blur', validateUsername);

passwordInput.addEventListener('input', () => {
    validatePassword();
    if (confirmPasswordInput.value) {
        validateConfirmPassword();
    }
});
passwordInput.addEventListener('blur', validatePassword);

confirmPasswordInput.addEventListener('input', validateConfirmPassword);
confirmPasswordInput.addEventListener('blur', validateConfirmPassword);

phoneInput.addEventListener('input', formatPhoneNumber);
phoneInput.addEventListener('blur', validatePhone);

recoveryEmailInput.addEventListener('input', validateRecoveryEmail);
recoveryEmailInput.addEventListener('blur', validateRecoveryEmail);

monthSelect.addEventListener('change', validateDateOfBirth);
dayInput.addEventListener('input', validateDateOfBirth);
yearInput.addEventListener('input', validateDateOfBirth);

genderSelect.addEventListener('change', validateGender);

form.addEventListener('submit', handleSubmit);

// Validation Functions

function validateFirstName() {
    const value = firstNameInput.value.trim();
    const alphabeticPattern = /^[A-Za-z]+$/;

    if (value === '') {
        showError(firstNameError, 'First name is required');
        markInvalid(firstNameInput);
        validationState.firstName = false;
        return false;
    }

    if (!alphabeticPattern.test(value)) {
        showError(firstNameError, 'First name must contain only letters');
        markInvalid(firstNameInput);
        validationState.firstName = false;
        return false;
    }

    if (value.length > 30) {
        showError(firstNameError, 'First name must be 30 characters or less');
        markInvalid(firstNameInput);
        validationState.firstName = false;
        return false;
    }

    clearError(firstNameError);
    markValid(firstNameInput);
    validationState.firstName = true;
    return true;
}

function validateLastName() {
    const value = lastNameInput.value.trim();
    const alphabeticPattern = /^[A-Za-z]+$/;

    if (value === '') {
        showError(lastNameError, 'Last name is required');
        markInvalid(lastNameInput);
        validationState.lastName = false;
        return false;
    }

    if (!alphabeticPattern.test(value)) {
        showError(lastNameError, 'Last name must contain only letters');
        markInvalid(lastNameInput);
        validationState.lastName = false;
        return false;
    }

    if (value.length > 30) {
        showError(lastNameError, 'Last name must be 30 characters or less');
        markInvalid(lastNameInput);
        validationState.lastName = false;
        return false;
    }

    clearError(lastNameError);
    markValid(lastNameInput);
    validationState.lastName = true;
    return true;
}

function validateUsername() {
    const value = usernameInput.value.trim().toLowerCase();

    if (value === '') {
        showError(usernameError, 'Username is required');
        usernameSuccess.textContent = '';
        markInvalid(usernameInput);
        validationState.username = false;
        return false;
    }

    if (value.length < 6) {
        showError(usernameError, 'Username must be at least 6 characters');
        usernameSuccess.textContent = '';
        markInvalid(usernameInput);
        validationState.username = false;
        return false;
    }

    if (value.length > 30) {
        showError(usernameError, 'Username must be 30 characters or less');
        usernameSuccess.textContent = '';
        markInvalid(usernameInput);
        validationState.username = false;
        return false;
    }

    // Check if username contains only valid characters
    const validUsernamePattern = /^[a-z0-9.]+$/;
    if (!validUsernamePattern.test(value)) {
        showError(usernameError, 'Username can only contain letters, numbers, and periods');
        usernameSuccess.textContent = '';
        markInvalid(usernameInput);
        validationState.username = false;
        return false;
    }

    // Check if username is unique (real-time check)
    if (isUsernameTaken(value)) {
        showError(usernameError, 'That username is taken. Try another.');
        usernameSuccess.textContent = '';
        markInvalid(usernameInput);
        validationState.username = false;
        return false;
    }

    clearError(usernameError);
    usernameSuccess.textContent = `${value}@gmail.com is available`;
    markValid(usernameInput);
    validationState.username = true;
    return true;
}

function isUsernameTaken(username) {
    // Check against simulated existing usernames
    if (existingUsernames.includes(username)) {
        return true;
    }

    // Check against registered users in localStorage
    return registeredUsers.some(user => user.username === username);
}

function validatePassword() {
    const value = passwordInput.value;
    const strengthIndicator = document.getElementById('passwordStrength');

    if (value === '') {
        showError(passwordError, 'Password is required');
        markInvalid(passwordInput);
        hidePasswordStrength();
        validationState.password = false;
        return false;
    }

    if (value.length < 8) {
        showError(passwordError, 'Use 8 or more characters');
        markInvalid(passwordInput);
        hidePasswordStrength();
        validationState.password = false;
        return false;
    }

    // Password strength validation
    const hasUpperCase = /[A-Z]/.test(value);
    const hasLowerCase = /[a-z]/.test(value);
    const hasNumbers = /\d/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);

    const strength = [hasUpperCase, hasLowerCase, hasNumbers, hasSpecialChar].filter(Boolean).length;

    if (strength < 3) {
        showError(passwordError, 'Password should contain uppercase, lowercase, numbers & symbols');
        markInvalid(passwordInput);
        showPasswordStrength('weak');
        validationState.password = false;
        return false;
    }

    clearError(passwordError);
    markValid(passwordInput);

    if (strength === 3) {
        showPasswordStrength('medium');
    } else {
        showPasswordStrength('strong');
    }

    validationState.password = true;
    return true;
}

function validateConfirmPassword() {
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (confirmPassword === '') {
        showError(confirmPasswordError, 'Please confirm your password');
        markInvalid(confirmPasswordInput);
        validationState.confirmPassword = false;
        return false;
    }

    if (password !== confirmPassword) {
        showError(confirmPasswordError, "Passwords don't match");
        markInvalid(confirmPasswordInput);
        validationState.confirmPassword = false;
        return false;
    }

    clearError(confirmPasswordError);
    markValid(confirmPasswordInput);
    validationState.confirmPassword = true;
    return true;
}

function formatPhoneNumber(e) {
    let value = e.target.value.replace(/\D/g, '');

    if (value.length > 0) {
        if (value.length <= 3) {
            value = `+1 (${value}`;
        } else if (value.length <= 6) {
            value = `+1 (${value.slice(0, 3)}) ${value.slice(3)}`;
        } else {
            value = `+1 (${value.slice(0, 3)}) ${value.slice(3, 6)}-${value.slice(6, 10)}`;
        }
    }

    e.target.value = value;
}

function validatePhone() {
    const value = phoneInput.value;
    const digitsOnly = value.replace(/\D/g, '');

    if (value === '') {
        showError(phoneError, 'Phone number is required');
        markInvalid(phoneInput);
        validationState.phone = false;
        return false;
    }

    if (digitsOnly.length !== 11) { // +1 and 10 digits
        showError(phoneError, 'Please enter a valid phone number');
        markInvalid(phoneInput);
        validationState.phone = false;
        return false;
    }

    clearError(phoneError);
    markValid(phoneInput);
    validationState.phone = true;
    return true;
}

function validateRecoveryEmail() {
    const value = recoveryEmailInput.value.trim();

    // Recovery email is optional
    if (value === '') {
        clearError(recoveryEmailError);
        recoveryEmailInput.classList.remove('error', 'success');
        validationState.recoveryEmail = true;
        return true;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(value)) {
        showError(recoveryEmailError, 'Please enter a valid email address');
        markInvalid(recoveryEmailInput);
        validationState.recoveryEmail = false;
        return false;
    }

    clearError(recoveryEmailError);
    markValid(recoveryEmailInput);
    validationState.recoveryEmail = true;
    return true;
}

function validateDateOfBirth() {
    const month = monthSelect.value;
    const day = parseInt(dayInput.value);
    const year = parseInt(yearInput.value);

    if (!month || !day || !year) {
        showError(dobError, 'Please enter your complete date of birth');
        validationState.dob = false;
        return false;
    }

    // Validate day range
    if (day < 1 || day > 31) {
        showError(dobError, 'Please enter a valid day (1-31)');
        validationState.dob = false;
        return false;
    }

    // Validate year range
    const currentYear = new Date().getFullYear();
    if (year < 1900 || year > currentYear) {
        showError(dobError, `Please enter a valid year (1900-${currentYear})`);
        validationState.dob = false;
        return false;
    }

    // Check if date is valid (e.g., Feb 30 is invalid)
    const date = new Date(year, month - 1, day);
    if (date.getMonth() + 1 !== parseInt(month) || date.getDate() !== day) {
        showError(dobError, 'Please enter a valid date');
        validationState.dob = false;
        return false;
    }

    // Check minimum age (13 years)
    const age = currentYear - year;
    if (age < 13) {
        showError(dobError, 'You must be at least 13 years old to create an account');
        validationState.dob = false;
        return false;
    }

    clearError(dobError);
    validationState.dob = true;
    return true;
}

function validateGender() {
    const value = genderSelect.value;

    if (value === '') {
        showError(genderError, 'Please select your gender');
        validationState.gender = false;
        return false;
    }

    clearError(genderError);
    validationState.gender = true;
    return true;
}

// Form Submission
function handleSubmit(e) {
    e.preventDefault();

    // Validate all fields
    const isValid = 
        validateFirstName() &&
        validateLastName() &&
        validateUsername() &&
        validatePassword() &&
        validateConfirmPassword() &&
        validatePhone() &&
        validateRecoveryEmail() &&
        validateDateOfBirth() &&
        validateGender();

    if (!isValid) {
        // Scroll to first error
        const firstError = document.querySelector('.error-message:not(:empty)');
        if (firstError) {
            firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return;
    }

    // Show loading state
    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.classList.add('loading');
    submitButton.disabled = true;

    // Simulate API call delay
    setTimeout(() => {
        registerUser();
        submitButton.classList.remove('loading');
        submitButton.disabled = false;
    }, 1500);
}

function registerUser() {
    // Create user object
    const user = {
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim(),
        username: usernameInput.value.trim().toLowerCase(),
        email: `${usernameInput.value.trim().toLowerCase()}@gmail.com`,
        password: passwordInput.value, // In real app, this would be hashed
        phone: phoneInput.value,
        recoveryEmail: recoveryEmailInput.value.trim(),
        dateOfBirth: {
            month: monthSelect.value,
            day: dayInput.value,
            year: yearInput.value
        },
        gender: genderSelect.value,
        registeredAt: new Date().toISOString(),
        verified: false
    };

    // Add to registered users
    registeredUsers.push(user);
    localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers));

    // Simulate sending confirmation email
    sendConfirmationEmail(user.email);

    // Show success screen
    showSuccessScreen(user.email);
}

function sendConfirmationEmail(email) {
    // In a real application, this would trigger a backend API call
    // For now, we'll just log it
    console.log(`Confirmation email sent to: ${email}`);

    // You could also store the email status in localStorage
    const emailLog = {
        email: email,
        sentAt: new Date().toISOString(),
        status: 'sent'
    };

    const emailLogs = JSON.parse(localStorage.getItem('confirmationEmails')) || [];
    emailLogs.push(emailLog);
    localStorage.setItem('confirmationEmails', JSON.stringify(emailLogs));
}

function showSuccessScreen(email) {
    // Hide form and show success screen
    form.classList.add('hidden');
    successScreen.classList.remove('hidden');

    // Display user's email
    document.getElementById('confirmEmail').textContent = email;

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Helper Functions

function showError(element, message) {
    element.textContent = message;
}

function clearError(element) {
    element.textContent = '';
}

function markInvalid(input) {
    input.classList.add('error');
    input.classList.remove('success');
}

function markValid(input) {
    input.classList.remove('error');
    input.classList.add('success');
}

function showPasswordStrength(level) {
    const strengthIndicator = document.getElementById('passwordStrength');
    
    if (!strengthIndicator.classList.contains('active')) {
        strengthIndicator.classList.add('active');
    }

    let html = '<div class="strength-bar strength-' + level + '">';
    html += '<div class="strength-fill"></div>';
    html += '</div>';
    html += '<div class="strength-text">';
    
    if (level === 'weak') {
        html += 'Weak password';
    } else if (level === 'medium') {
        html += 'Medium password';
    } else {
        html += 'Strong password';
    }
    
    html += '</div>';

    strengthIndicator.innerHTML = html;
}

function hidePasswordStrength() {
    const strengthIndicator = document.getElementById('passwordStrength');
    strengthIndicator.classList.remove('active');
    strengthIndicator.innerHTML = '';
}

// Debounce function for real-time validation
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Gmail Registration Form Loaded');
    console.log('Existing usernames:', existingUsernames);
});

// Continue button: return to signup (dummy behavior)
document.addEventListener('DOMContentLoaded', () => {
    const continueBtn = document.getElementById('continueBtn');
    if (!continueBtn) return;

    continueBtn.addEventListener('click', () => {
        // Hide success screen and show the form again
        successScreen.classList.add('hidden');
        form.classList.remove('hidden');

        // Reset the form fields and validation UI
        form.reset();
        document.querySelectorAll('.error-message').forEach(el => el.textContent = '');
        document.querySelectorAll('input, select').forEach(el => el.classList.remove('error', 'success'));
        const passwordStrength = document.getElementById('passwordStrength');
        if (passwordStrength) { passwordStrength.classList.remove('active'); passwordStrength.innerHTML = ''; }
        if (usernameSuccess) usernameSuccess.textContent = '';

        // Reset validation state
        for (const key in validationState) {
            if (Object.prototype.hasOwnProperty.call(validationState, key)) {
                validationState[key] = (key === 'recoveryEmail') ? true : false;
            }
        }

        // Scroll to top of the form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});