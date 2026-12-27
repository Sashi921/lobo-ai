
import { User } from "../models/User.model.js";
import jwt from "jsonwebtoken";
import { asyncHandler } from "../utils/asyncHandler.js";
import { apiresponse } from "../utils/apiresponse.js";
import apierror from "../utils/apierror.js";

const isProduction = process.env.NODE_ENV === "production";

const cookieOptions = () => ({
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/"
});

// Generate access and refresh tokens
const generateTokens = async (userId) => {
    const user = await User.findById(userId);

    if (!user) {
        throw new apierror("User not found", 404);
    }

    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;

    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
};

// Refresh access token
const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingToken =
        req.cookies?.refreshToken ||
        req.header("Authorization")?.replace("Bearer ", "");

    if (!incomingToken) {
        throw new apierror("Refresh token is required", 401);
    }

    let decodedToken;

    try {
        decodedToken = jwt.verify(
            incomingToken,
            process.env.REFRESH_TOKEN_SECRET
        );
    } catch {
        throw new apierror("Invalid or expired refresh token", 401);
    }

    const user = await User.findById(decodedToken?._id);

    if (!user) {
        throw new apierror("User not found", 401);
    }

    if (incomingToken !== user.refreshToken) {
        throw new apierror("Session expired. Please login again", 403);
    }

    const { accessToken, refreshToken } =
        await generateTokens(user._id);

    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions())
        .cookie("refreshToken", refreshToken, cookieOptions())
        .json(
            new apiresponse(
                200,
                { accessToken, refreshToken },
                "Tokens refreshed successfully"
            )
        );
});

// Register user
const registeruser = asyncHandler(async (req, res) => {
    const {
        username,
        email,
        password,
        role = "patient",
        providerCategory = ""
    } = req.body || {};

    if (
        typeof username !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        !username.trim() ||
        !email.trim() ||
        !password
    ) {
        throw new apierror("All fields are required", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
        email: normalizedEmail
    });

    if (existingUser) {
        throw new apierror("User already exists", 409);
    }

    const normalizedRole = role === "doctor" ? "doctor" : "patient";

    if (normalizedRole === "doctor" && !providerCategory) {
        throw new apierror(
            "Service type is required for service providers",
            400
        );
    }

    const newUser = await User.create({
        username: username.trim(),
        email: normalizedEmail,
        password,
        role: normalizedRole,
        providerCategory:
            normalizedRole === "doctor" ? providerCategory : ""
    });

    const accessToken = newUser.generateAccessToken();
    const refreshToken = newUser.generateRefreshToken();

    newUser.refreshToken = refreshToken;

    await newUser.save({ validateBeforeSave: false });

    const createdUser = await User.findById(newUser._id)
        .select("-password -refreshToken");

    return res.status(201)
        .cookie("accessToken", accessToken, cookieOptions())
        .cookie("refreshToken", refreshToken, cookieOptions())
        .json({
            success: true,
            message: "User registered successfully",
            user: createdUser,
            accessToken,
            refreshToken
        });
});

// Login user
const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};

    if (
        typeof email !== "string" ||
        typeof password !== "string" ||
        !email.trim() ||
        !password
    ) {
        throw new apierror("Email and password are required", 400);
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({
        email: normalizedEmail
    });

    if (!user) {
        throw new apierror("Invalid credentials", 401);
    }

    const isPasswordMatch = await user.ispasswordmatch(password);

    if (!isPasswordMatch) {
        throw new apierror("Invalid credentials", 401);
    }

    const { accessToken, refreshToken } =
        await generateTokens(user._id);

    const loggedInUser = await User.findById(user._id)
        .select("-password -refreshToken");

    return res.status(200)
        .cookie("accessToken", accessToken, cookieOptions())
        .cookie("refreshToken", refreshToken, cookieOptions())
        .json({
            success: true,
            message: "Login successful",
            user: loggedInUser,
            accessToken,
            refreshToken
        });
});

// Logout user
const logout = asyncHandler(async (req, res) => {
    if (!req.user?._id) {
        throw new apierror("Unauthorized request", 401);
    }

    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1
            }
        }
    );

    return res.status(200)
        .clearCookie("accessToken", cookieOptions())
        .clearCookie("refreshToken", cookieOptions())
        .json({
            success: true,
            message: "Logged out successfully"
        });
});

export {
    registeruser,
    login,
    logout,
    refreshAccessToken
};
