import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

const userSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: [true, "Username is required"],
            unique: true,
            trim: true,
            minlength: [3, "Username must be at least 3 characters"]
        },
        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address"]
        },
        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [8, "Password must be at least 8 characters"]
        },
        refreshToken: {
            type: String,
        },
        fullName: { type: String, trim: true },
        phone: { type: String, trim: true },
        address: { type: String, trim: true },
        avatar: {
            public_id: { type: String, default: "" },
            url: { type: String, default: "/assets/default-profile.svg" }
        },
        coverImage: {
            type: String,   // cloudinary url
            default: "/assets/default-cover.svg"
        },
        isActive: {
            type: Boolean,
            default: true
        },
        role: {
            type: String,
            enum: ["user", "collector", "admin"],
            default: "user"
        }   
    }, 
    { timestamps: true }
);

// Pre-save hook to hash password
userSchema.pre("save", async function(next) {
    if (!this.isModified("password")) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function(candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};


userSchema.methods.generateAccessToken = function() {
    return jwt.sign(
        {
            _id: this._id,
            email: this.email,
            username: this.username,
        },
        env.accessTokenSecret,
        { 
            expiresIn: env.accessTokenExpiry
        }
    );
}

userSchema.methods.generateRefreshToken = function() {
    return jwt.sign(
        {
            _id: this._id,
        },
        env.refreshTokenSecret,
        { expiresIn: env.refreshTokenExpiry }
    );
}

export const User = mongoose.model("User", userSchema);
