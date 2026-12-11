
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import generateToken from "../utils/generateToken.js";
import { z } from "zod";

const registerSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email(),
    password: z.string().min(8).max(72)
});

const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1).max(72)
});

// Register user
export const register = async (req, res) => {
    try {
        const result = registerSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration data",
                errors: result.error.issues
            });
        }

        const { name, password } = result.data;
        const email = result.data.email.toLowerCase();

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "viewer"
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful",
            token: generateToken(user._id.toString()),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "User already exists"
            });
        }

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Registration failed"
        });
    }
};

// Login user
export const login = async (req, res) => {
    try {
        const result = loginSchema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid login data"
            });
        }

        const { password } = result.data;
        const email = result.data.email.toLowerCase();

        const user = await User.findOne({ email })
            .select("+password");

        if (
            !user ||
            !user.isActive ||
            !(await bcrypt.compare(password, user.password))
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token: generateToken(user._id.toString()),
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Login failed"
        });
    }
};

// Get current user
export const getMe = async (req, res) => {
    return res.status(200).json({
        success: true,
        user: req.user
    });
};
