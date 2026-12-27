import { Shop } from "../models/Shop.model.js";
import { User } from "../models/User.model.js";

/**
 * Controller to create a new merchant shop and upgrade user account role to "merchant"
 * @route POST /api/shops/create
 * @access Protected (Requires logged-in user)
 */
export const createShop = async (req, res) => {
    try {
        const userId = req.user._id;
        const {
            brandName,
            tagline,
            category,
            description,
            address,
            contactPhone,
            contactEmail,
            businessHours,
            offerings,
            retroBadge
        } = req.body;

        // Validate required fields
        if (!brandName || !category) {
            return res.status(400).json({
                success: false,
                message: "Brand name and business category are required."
            });
        }

        // Check if user already owns a shop
        const existingShop = await Shop.findOne({ owner: userId });
        if (existingShop) {
            return res.status(400).json({
                success: false,
                message: "You already have a registered shop profile.",
                shop: existingShop
            });
        }

        // Upgrade user role to merchant if not already set
        await User.findByIdAndUpdate(userId, { role: "merchant" });

        // Create new shop instance
        const newShop = await Shop.create({
            owner: userId,
            brandName,
            tagline: tagline || "Empowering local commerce with retro elegance",
            category,
            description: description || "Welcome to our shop!",
            address: address || "Online / Local Store",
            contactPhone: contactPhone || "",
            contactEmail: contactEmail || req.user.email,
            businessHours: businessHours || "Mon - Sat: 9:00 AM - 7:00 PM",
            offerings: Array.isArray(offerings) ? offerings : [
                { title: "Standard Service/Product", price: 49, description: "Quality custom service", category: category }
            ],
            ...(retroBadge ? { retroBadge: String(retroBadge).trim() } : {})
        });

        return res.status(201).json({
            success: true,
            message: "Merchant shop created successfully! Role updated to Merchant.",
            shop: newShop
        });

    } catch (error) {
        console.error("Error creating shop:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to create shop profile."
        });
    }
};

/**
 * Controller to get current logged-in user's merchant shop details
 * @route GET /api/shops/my-shop
 * @access Protected
 */
export const getMyShop = async (req, res) => {
    try {
        const userId = req.user._id;
        const shop = await Shop.findOne({ owner: userId }).populate("owner", "username email role");

        if (!shop) {
            return res.status(404).json({
                success: false,
                message: "No shop profile found for this user account."
            });
        }

        return res.status(200).json({
            success: true,
            shop
        });
    } catch (error) {
        console.error("Error fetching my shop:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch shop details."
        });
    }
};

/**
 * Controller to fetch all registered merchant shops for public discovery
 * @route GET /api/shops/all
 * @access Public
 */
export const getAllShops = async (req, res) => {
    try {
        const shops = await Shop.find().populate("owner", "username email").sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: shops.length,
            shops
        });
    } catch (error) {
        console.error("Error fetching all shops:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to load shop directory."
        });
    }
};

/**
 * Controller to update merchant shop details and offerings
 * @route PUT /api/shops/update
 * @access Protected
 */
export const updateShop = async (req, res) => {
    try {
        const userId = req.user._id;
        const updateData = req.body;

        const updatedShop = await Shop.findOneAndUpdate(
            { owner: userId },
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!updatedShop) {
            return res.status(404).json({
                success: false,
                message: "Shop profile not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Shop profile updated successfully!",
            shop: updatedShop
        });

    } catch (error) {
        console.error("Error updating shop:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to update shop details."
        });
    }
};
