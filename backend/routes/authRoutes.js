
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/user");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// Basic in-memory login rate limiter
const loginAttempts = new Map();

function loginRateLimit(req, res, next) {
  const key = req.ip;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 10;

  let record = loginAttempts.get(key);

  if (!record || now - record.start > windowMs) {
    record = { start: now, count: 0 };
  }

  if (record.count >= maxAttempts) {
    return res.status(429).json({
      message: "Too many login attempts. Please try again later.",
    });
  }

  record.count++;
  loginAttempts.set(key, record);

  next();
}

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT configuration is missing.");
  }

  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const body = req.body || {};

    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!/^[A-Za-z ]{1,16}$/.test(name)) {
      return res.status(400).json({
        message: "Name must contain only letters and spaces, maximum 16 characters.",
      });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({
        message: "Phone number must contain exactly 10 digits.",
      });
    }

    if (
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        message: "Please enter a valid email address.",
      });
    }

    if (
      password.length < 8 ||
      password.length > 128 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password) ||
      !/\d/.test(password) ||
      !/[^A-Za-z0-9]/.test(password)
    ) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number and one special character.",
      });
    }

    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email or phone number is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      phone,
      email,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "Account created successfully. Please login.",
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
    });

  } catch (error) {
    console.error("Registration error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email or phone number is already registered.",
      });
    }

    return res.status(500).json({
      message: "Unable to create account. Please try again.",
    });
  }
});

// LOGIN
router.post("/login", loginRateLimit, async (req, res) => {
  try {
    const body = req.body || {};

    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (
      !email ||
      email.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !password ||
      password.length > 128
    ) {
      return res.status(400).json({
        message: "Please enter a valid email and password.",
      });
    }

    const user = await User.findOne({ email });

    // Use a consistent response for incorrect credentials.
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password.",
      });
    }

    const token = createToken(user._id.toString());

    return res.status(200).json({
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
      },
    });

  } catch (error) {
    console.error("Login error:", error.message);

    return res.status(500).json({
      message: "Unable to login. Please try again.",
    });
  }
});

// GET LOGGED-IN USER
router.get("/me", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      id: user._id,
      name: user.name,
      phone: user.phone,
      email: user.email,
    });

  } catch (error) {
    console.error("User session error:", error.message);

    return res.status(500).json({
      message: "Unable to retrieve user information.",
    });
  }
});

module.exports = router;