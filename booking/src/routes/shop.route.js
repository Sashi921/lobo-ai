import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import {
    createShop,
    getMyShop,
    getAllShops,
    updateShop
} from "../controllers/shop.controller.js";

// Initialize express router for shop endpoints
const router = Router();

/**
 * @route POST /api/shops/create
 * @desc Onboard merchant and create brand/shop profile
 * @access Protected
 */
router.post("/create", verifyJWT, createShop);

/**
 * @route GET /api/shops/my-shop
 * @desc Get currently authenticated merchant's shop details
 * @access Protected
 */
router.get("/my-shop", verifyJWT, getMyShop);

/**
 * @route GET /api/shops/all
 * @desc Public route to browse all registered shops and brands
 * @access Public
 */
router.get("/all", getAllShops);

/**
 * @route PUT /api/shops/update
 * @desc Update merchant shop details, business hours, offerings
 * @access Protected
 */
router.put("/update", verifyJWT, updateShop);

export default router;
