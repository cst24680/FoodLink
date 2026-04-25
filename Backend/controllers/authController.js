import db from '../config/db.js';
import jwt from 'jsonwebtoken';
import { createNotificationForAllAdmins } from './notificationController.js';

const JWT_SECRET = process.env.JWT_SECRET || 'foodlink-secret';
const JWT_EXPIRES = '7d';

// Validation helpers
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = ['donor', 'receiver', 'volunteer'];
const MIN_PASSWORD_LENGTH = 6;
const MAX_PASSWORD_LENGTH = 128;
const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 100;
const PHONE_REGEX = /^[\d\s+\-()]{10,20}$/;

function validateEmail(email) {
    if (!email || typeof email !== 'string') return 'Email is required';
    const trimmed = email.trim();
    if (!trimmed) return 'Email is required';
    if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address';
    if (trimmed.length > 254) return 'Email is too long';
    return null;
}

function validatePassword(password, isLogin = false) {
    if (!password || typeof password !== 'string') return 'Password is required';
    if (password.length < MIN_PASSWORD_LENGTH)
        return isLogin ? 'Password is required' : `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
    if (!isLogin && password.length > MAX_PASSWORD_LENGTH)
        return `Password must be at most ${MAX_PASSWORD_LENGTH} characters`;
    return null;
}

function validateName(name) {
    if (!name || typeof name !== 'string') return 'Name is required';
    const trimmed = name.trim();
    if (trimmed.length < MIN_NAME_LENGTH) return `Name must be at least ${MIN_NAME_LENGTH} characters`;
    if (trimmed.length > MAX_NAME_LENGTH) return `Name must be at most ${MAX_NAME_LENGTH} characters`;
    return null;
}

function validatePhone(phone) {
    if (phone == null || phone === '') return null;
    const str = String(phone).trim();
    if (str === '') return null;
    if (!PHONE_REGEX.test(str)) return 'Please enter a valid phone number (10–20 digits/symbols)';
    return null;
}

function validateRole(role) {
    if (!role || typeof role !== 'string') return 'Please select a role';
    if (!VALID_ROLES.includes(role.trim().toLowerCase())) return 'Please select a valid role';
    return null;
}

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
export const registerUser = async (req, res) => {
    const { name, email, password, phone, role } = req.body;

    const nameError = validateName(name);
    if (nameError) return res.status(400).json({ message: nameError });

    const emailError = validateEmail(email);
    if (emailError) return res.status(400).json({ message: emailError });

    const passwordError = validatePassword(password, false);
    if (passwordError) return res.status(400).json({ message: passwordError });

    const phoneError = validatePhone(phone);
    if (phoneError) return res.status(400).json({ message: phoneError });

    const roleError = validateRole(role);
    if (roleError) return res.status(400).json({ message: roleError });

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim().toLowerCase();
    const trimmedRole = String(role).trim().toLowerCase();

    try {
        const [userExists] = await db.query('SELECT * FROM users WHERE email = ?', [trimmedEmail]);
        if (userExists.length > 0) {
            return res.status(400).json({ message: 'An account with this email already exists' });
        }

        const isActive = trimmedRole === 'donor' ? 1 : 0;
        const [result] = await db.query(
            'INSERT INTO users (name, email, password, phone, role, is_active) VALUES (?, ?, ?, ?, ?, ?)',
            [trimmedName, trimmedEmail, password, phone ? String(phone).trim() : null, trimmedRole, isActive]
        );

        // Notify all admins when a new Donor, Receiver, or Volunteer registers
        const roleLabel = trimmedRole.charAt(0).toUpperCase() + trimmedRole.slice(1);
        await createNotificationForAllAdmins(
            `New ${roleLabel} registered: ${trimmedName} (${trimmedEmail}).`
        );

        const newUser = {
            id: result.insertId,
            name: trimmedName,
            email: trimmedEmail,
            role: trimmedRole,
            token: generateToken(result.insertId),
        };
        res.status(201).json(newUser);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const loginUser = async (req, res) => {
    const { email, password } = req.body;

    const emailError = validateEmail(email);
    if (emailError) return res.status(400).json({ message: emailError });

    const passwordError = validatePassword(password, true);
    if (passwordError) return res.status(400).json({ message: passwordError });

    const trimmedEmail = String(email).trim().toLowerCase();

    try {
        const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [trimmedEmail]);
        if (rows.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }
        const user = rows[0];
        const storedPassword = user.password;
        if (storedPassword == null || storedPassword === '') {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        if (password !== storedPassword) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        if (!user.is_active) {
            return res.status(403).json({
                message: 'Your account is pending approval. Please wait for an administrator to approve your account before you can log in.',
            });
        }

        res.json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user.id),
        });
    } catch (error) {
        console.error('Login error:', error);
        const message = error.code === 'ER_ACCESS_DENIED_ERROR'
            ? 'Database connection failed. Check server configuration.'
            : 'Server error';
        res.status(500).json({ message });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
export const getMe = async (req, res) => {
    res.status(200).json(req.user);
};

function generateToken(id) {
    return jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
}
