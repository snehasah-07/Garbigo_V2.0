import { ApiError } from '../utils/ApiError.js';
import { ALL_ROLES } from '../config/roles.js';

const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const isBlank = (value) => typeof value !== 'string' || value.trim() === '';

export const validateRegistration = (req, res, next) => {
    const { username, email, password, role } = req.body;

    if ([username, email, password].some(isBlank)) {
        throw new ApiError(400, 'Username, email, and password are required');
    }

    if (username.trim().length < 3 || username.trim().length > 20) {
        throw new ApiError(400, 'Username must be between 3 and 20 characters');
    }

    if (!USERNAME_REGEX.test(username.trim())) {
        throw new ApiError(400, 'Username can only contain letters, numbers, and underscores');
    }

    if (!EMAIL_REGEX.test(email.trim())) {
        throw new ApiError(400, 'Please provide a valid email address');
    }

    if (password.length < 8) {
        throw new ApiError(400, 'Password must be at least 8 characters long');
    }

    if (role && !ALL_ROLES.includes(role)) {
        throw new ApiError(400, "Invalid role specified. Must be 'user', 'collector', or 'admin'");
    }

    next();
};

export const validateLogin = (req, res, next) => {
    const { email, username, password, role } = req.body;

    if (isBlank(email) && isBlank(username)) {
        throw new ApiError(400, 'Either email or username is required');
    }

    if (email && !EMAIL_REGEX.test(email.trim())) {
        throw new ApiError(400, 'Please provide a valid email address');
    }

    if (username && username.trim().length < 3) {
        throw new ApiError(400, 'Username must be at least 3 characters long');
    }

    if (isBlank(password)) {
        throw new ApiError(400, 'Password is required');
    }

    if (role && !ALL_ROLES.includes(role)) {
        throw new ApiError(400, "Invalid role specified. Must be 'user', 'collector', or 'admin'");
    }

    next();
};

export const validateEmailOrUsername = (req, res, next) => {
    const { email, username } = req.body;
    
    if (isBlank(email) && isBlank(username)) {
        throw new ApiError(400, 'Either email or username is required');
    }
    
    next();
};

export const handleValidationErrors = (req, res, next) => next();
