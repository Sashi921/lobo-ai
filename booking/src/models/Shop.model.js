import mongoose from "mongoose";

/**
 * Shop / Brand Schema
 * Stores merchant account business details, custom brand information,
 * location, contact info, business hours, and offered services/products.
 */
const shopSchema = new mongoose.Schema({
    // Reference to the merchant user who owns and manages this shop/brand
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true, // One primary shop per merchant user account
    },
    // Official Business / Brand Name
    brandName: {
        type: String,
        required: [true, "Brand or shop name is required"],
        trim: true,
    },
    // Catchy tagline or motto for the brand
    tagline: {
        type: String,
        default: "Empowering local commerce with retro elegance",
        trim: true,
    },
    // Industry or business category (e.g. Healthcare, Wellness, Retail, Services, Fashion)
    category: {
        type: String,
        required: [true, "Shop category is required"],
        default: "Retail & Services",
        trim: true,
    },
    // Detailed bio or description of the shop / brand vision
    description: {
        type: String,
        default: "Welcome to our shop! We provide premium quality products and customized services.",
        trim: true,
    },
    // Physical address or operating region
    address: {
        type: String,
        default: "Online / Local Store",
        trim: true,
    },
    // Official contact phone number
    contactPhone: {
        type: String,
        default: "",
        trim: true,
    },
    // Official business email address
    contactEmail: {
        type: String,
        default: "",
        trim: true,
    },
    // Business operating hours (e.g. Mon-Fri: 9AM - 6PM)
    businessHours: {
        type: String,
        default: "Mon - Sat: 9:00 AM - 7:00 PM",
        trim: true,
    },
    // List of offered products or services with pricing and descriptions
    offerings: [
        {
            title: { type: String, required: true },
            price: { type: Number, required: true, default: 0 },
            description: { type: String, default: "" },
            category: { type: String, default: "General" }
        }
    ],
    // Verification badge status for trusted merchants
    isVerified: {
        type: Boolean,
        default: true
    },
    // Brand aesthetic badge or custom retro tagline
    retroBadge: {
        type: String,
        default: "RETRO MAC v1.0"
    }
}, {
    timestamps: true // Automatically maintains createdAt and updatedAt timestamps
});

export const Shop = mongoose.model("Shop", shopSchema);
