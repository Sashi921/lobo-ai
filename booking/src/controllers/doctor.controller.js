
import { Booking } from "../models/booking.model.js";
import { Doctor } from "../models/Doctor.model.js";
import { User } from "../models/User.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const createDoctor = asyncHandler(async (req, res) => {
    if (!req.user?._id) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const {
        name,
        specialization,
        email,
        phone,
        workingHours,
        slotDuration,
        daysAvailable,
        timezone
    } = req.body;

    if (
        !name ||
        !specialization ||
        !email ||
        !workingHours ||
        !slotDuration ||
        !daysAvailable
    ) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const existingDoctor = await Doctor.findOne({
        $or: [
            { userId: req.user._id },
            { email }
        ]
    });

    if (existingDoctor) {
        return res.status(409).json({
            message: "Doctor profile already exists"
        });
    }

    const doctor = await Doctor.create({
        userId: req.user._id,
        name,
        specialization,
        email,
        phone,
        workingHours,
        slotDuration,
        daysAvailable,
        timezone
    });

    await User.findByIdAndUpdate(req.user._id, {
        $set: { role: "doctor" }
    });

    return res.status(201).json({
        message: "Doctor created successfully",
        doctor
    });
});

const getAppointments = asyncHandler(async (req, res) => {
    const { doctorId } = req.params;

    if (!req.user?._id) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }

    const doctor = await Doctor.findById(doctorId);

    if (!doctor) {
        return res.status(404).json({
            message: "Doctor not found"
        });
    }

    const isAdmin = req.user.role === "admin";

    const isDoctorOwner =
        doctor.userId?.toString() === req.user._id.toString();

    if (!isAdmin && !isDoctorOwner) {
        return res.status(403).json({
            message: "Not authorized to view these appointments"
        });
    }

    const appointments = await Booking.find({
        doctorId: doctorId
    }).populate("patientId", "username email");

    return res.status(200).json({
        message: "Appointments retrieved successfully",
        appointments
    });
});

// Restaurant controller placeholder
const createRestaurant = asyncHandler(async (req, res) => {
    return res.status(501).json({
        message: "Restaurant creation is not implemented yet"
    });
});

export {
    createDoctor,
    getAppointments,
    createRestaurant
};
