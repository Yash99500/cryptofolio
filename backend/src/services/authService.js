
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const registerUser = async ({ name, email, password }) => {

    // 1. Validate required fields
    if (!name || !email || !password) {
        throw new Error("All fields are required");
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Check whether user already exists
    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw new Error("Email already registered");
    }

    // 4. Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // 5. Create user
    const user = await User.create({
        name,
        email: normalizedEmail,
        passwordHash
    });

    // 6. Never return password hash
    return {
        id: user._id,
        name: user.name,
        email: user.email
    };
};

export const loginUser = async ({ email, password }) => {

    // 1. Validate input
    if (!email || !password) {
        const error = new Error("Email and password are required");
        error.statusCode = 400;
        throw error;
    }

    // 2. Find user
    // passwordHash has select:false in our schema,
    // so explicitly include it.
    const user = await User.findOne({
        email: email.trim().toLowerCase()
    }).select("+passwordHash");

    if (!user) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(
        password,
        user.passwordHash
    );

    if (!isMatch) {
        const error = new Error("Invalid email or password");
        error.statusCode = 401;
        throw error;
    }

    // 4. Generate JWT
    const token = jwt.sign(
        {
            userId: user._id.toString()
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );

    // 5. Return token and safe user data
    return {
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email
        }
    };
};



