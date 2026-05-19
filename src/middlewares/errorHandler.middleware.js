import { ApiError } from "../utils/ApiError.js";
import { env } from "../config/env.js";

// Global error handling middleware
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = 'Resource not found';
        error = new ApiError(404, message);
    }

    // Mongoose duplicate key error
    if (err.code === 11000) {
        const message = 'Duplicate field value entered';
        error = new ApiError(400, message);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        error = new ApiError(400, message);
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        const message = 'Invalid token';
        error = new ApiError(401, message);
    }

    if (err.name === 'TokenExpiredError') {
        const message = 'Token expired';
        error = new ApiError(401, message);
    }

    const statusCode = error.statusCode || 500;
    if (statusCode >= 500) {
        console.error('Server error:', err);
        console.error('Error Stack:', err.stack);
    } else {
        console.warn(`${statusCode} ${req.method} ${req.originalUrl}: ${error.message}`);
    }

    // Always return JSON response
    res.status(statusCode).json({
        success: false,
        message: error.message || 'Internal Server Error',
        ...(env.nodeEnv === 'development' && { stack: err.stack })
    });
};

export { errorHandler };
