const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");

// ==================================
// JWT AUTHENTICATION MIDDLEWARE
// ==================================

const auth = (req, res, next) => {
    try {
        const token = req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            return res.status(401).json({
                message: "Access denied. No token provided"
            });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// ==================================
// 1. REGISTER USER
// POST /api/users
// ==================================

router.post("/", async (req, res) => {
    try {
        const { name, email, password, age } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all required fields"
            });
        }

        if (name.trim().length < 3) {
            return res.status(400).json({
                message: "Name must contain at least 3 characters"
            });
        }

        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            return res.status(400).json({
                message: "Invalid email format"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must be at least 6 characters"
            });
        }

        if (age !== undefined &&
            (!Number.isFinite(Number(age)) ||
             Number(age) < 1 ||
             Number(age) > 120)) {
            return res.status(400).json({
                message: "Age must be between 1 and 120"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            ...(age !== undefined ? { age: Number(age) } : {})
        });

        res.status(201).json({
            message: "User created successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});

// ==================================
// 2. LOGIN USER
// POST /api/users/login
// ==================================

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.trim().toLowerCase()
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                age: user.age
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});

// ==================================
// 3. GET ALL USERS
// GET /api/users
// ==================================

router.get("/", auth, async (req, res) => {
    try {
        const users = await User.find().select("-password");

        res.status(200).json(users);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch users",
            error: error.message
        });
    }
});

// ==================================
// 4. GET SINGLE USER
// GET /api/users/:id
// ==================================

router.get("/:id", auth, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const user = await User.findById(id).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json(user);

    } catch (error) {
        res.status(500).json({
            message: "Unable to fetch user",
            error: error.message
        });
    }
});

// ==================================
// 5. UPDATE USER
// PUT /api/users/:id
// ==================================

router.put("/:id", auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, age } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        if (name === undefined &&
            email === undefined &&
            age === undefined) {
            return res.status(400).json({
                message: "Provide details to update"
            });
        }

        const updateData = {};

        if (name !== undefined) {
            if (typeof name !== "string" || name.trim().length < 3) {
                return res.status(400).json({
                    message: "Name must contain at least 3 characters"
                });
            }

            updateData.name = name.trim();
        }

        if (email !== undefined) {
            if (typeof email !== "string" ||
                !/^\S+@\S+\.\S+$/.test(email.trim())) {
                return res.status(400).json({
                    message: "Invalid email format"
                });
            }

            updateData.email = email.trim().toLowerCase();
        }

        if (age !== undefined) {
            if (!Number.isFinite(Number(age)) ||
                Number(age) < 1 ||
                Number(age) > 120) {
                return res.status(400).json({
                    message: "Invalid age"
                });
            }

            updateData.age = Number(age);
        }

        const user = await User.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User updated successfully",
            user
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email already exists"
            });
        }

        res.status(500).json({
            message: "Unable to update user",
            error: error.message
        });
    }
});

// ==================================
// 6. DELETE USER
// DELETE /api/users/:id
// ==================================

router.delete("/:id", auth, async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                message: "Invalid user ID"
            });
        }

        const user = await User.findByIdAndDelete(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        res.status(200).json({
            message: "User deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to delete user",
            error: error.message
        });
    }
});

module.exports = router;