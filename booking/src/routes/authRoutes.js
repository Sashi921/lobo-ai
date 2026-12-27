import express from "express";
import { registeruser, login, logout, refreshAccessToken } from "../controllers/auth.controllers.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = express.Router();

// Test route
router.get('/test', (req, res) => {
    res.json({ 
        message: 'Auth routes working!', 
        timestamp: new Date() 
    });
});

// Register route
router.post('/register', registeruser);

// Login route
router.post('/login', login);

// Refresh access token
router.post('/refresh-token', refreshAccessToken);

// Logout route (protected)
router.post('/logout', verifyJWT, logout);

export default router;