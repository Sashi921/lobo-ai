import { Booking } from "../models/booking.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import apierror from "../utils/apierror.js";
import { Schedule } from "../models/schedule.model.js";
import { Shop } from "../models/Shop.model.js";

// Create a new booking
const createBooking = asyncHandler(async (req, res) => {
    const {
        doctorId,
        shopId,
        doctorName,
        serviceName,
        location,
        price = 0,
        paymentMethod = "pay_at_venue",
        customerName,
        customerEmail,
        customerPhone,
        appointmentDate,
        appointmentTime,
        service,
        disease
    } = req.body || {};

    if (!customerName || !customerEmail || !customerPhone || !appointmentDate || !appointmentTime || !service) {
        throw new apierror("All required booking fields must be filled", 400);
    }

    const hasDoctorId = Boolean(doctorId && String(doctorId).trim());
    const hasShopId = Boolean(shopId && String(shopId).trim());
    let scheduleSlot = null;

    if (hasDoctorId) {
        if (!disease) {
            throw new apierror("Reason or notes are required for doctor appointments", 400);
        }

        scheduleSlot = await Schedule.findOne({
            doctorId,
            date: new Date(appointmentDate),
            time: appointmentTime
        });

        if (!scheduleSlot) {
            throw new apierror("This slot is not available in doctor schedule", 404);
        }

        if (scheduleSlot.isBooked) {
            throw new apierror("This time slot is already booked", 409);
        }
    }

    const booking = await Booking.create({
        doctorId: hasDoctorId ? doctorId : null,
        shopId: hasShopId ? shopId : null,
        serviceName: (serviceName || doctorName || service || "Local Venue").trim(),
        location: typeof location === "string" ? location.trim() : "",
        price: Number(price) || 0,
        paymentMethod: paymentMethod === "instant_upi" ? "instant_upi" : "pay_at_venue",
        disease: typeof disease === "string" && disease.trim() ? disease.trim() : "General booking",
        patientId: req.user._id, // from JWT middleware
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        customerPhone: customerPhone.trim(),
        appointmentDate: new Date(appointmentDate),
        appointmentTime,
        service: service.trim(),
        status: hasDoctorId ? "pending" : "confirmed",
    });

    if (scheduleSlot) {
        scheduleSlot.isBooked = true;
        scheduleSlot.patient = req.user._id;
        await scheduleSlot.save();
    }

    return res.status(201).json({
        success: true,
        message: "Booking created successfully",
        booking,
        confirmationId: booking.confirmationId
    });
});

// Get booking by confirmation ID
const getBookingByConfirmationId = asyncHandler(async (req, res) => {
    const { confirmationId } = req.params;

    const booking = await Booking.findOne({ confirmationId })
        .populate("doctorId", "name specialization email phone")
        .populate("patientId", "username email");

    if (!booking) {
        throw new apierror("Booking not found", 404);
    }

    return res.status(200).json({
        success: true,
        booking
    });
});

// Get all bookings of the logged-in patient
const getMyBookings = asyncHandler(async (req, res) => {
    const bookings = await Booking.find({
         patientId: req.user._id 

    })
        .populate("doctorId", "name specialization email phone")
        .sort({ appointmentDate: 1 }); // sort by soonest first

    return res.status(200).json({
        success: true,
        total: bookings.length,
        bookings
    });
});

// Cancel booking by confirmation ID
const cancelBooking = asyncHandler(async (req, res) => {
    const { confirmationId } = req.params;

    const booking = await Booking.findOne({ confirmationId });

    if (!booking) {
        throw new apierror("Booking not found", 404);
    }

    // Only the patient who made it can cancel
    if (booking.patientId.toString() !== req.user._id.toString()) {
        throw new apierror("You are not authorized to cancel this booking", 403);
    }

    if (booking.status === "cancelled") {
        throw new apierror("Booking is already cancelled", 400);
    }

    if (booking.status === "completed") {
        throw new apierror("Cannot cancel a completed booking", 400);
    }

    booking.status = "cancelled";
    await booking.save();

    if (booking.doctorId) {
        const scheduleSlot = await Schedule.findOne({
            doctorId: booking.doctorId,
            date: booking.appointmentDate,
            time: booking.appointmentTime
        });

        if (scheduleSlot) {
            scheduleSlot.isBooked = false;
            scheduleSlot.patient = null;
            await scheduleSlot.save();
        }
    }

    return res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
    
    });
});

// Reschedule booking by confirmation ID
const rescheduleBooking = asyncHandler(async (req, res) => {
    const { confirmationId } = req.params;
    const { appointmentDate, appointmentTime } = req.body;

    if (!appointmentDate || !appointmentTime) {
        throw new apierror("New date and time are required", 400);
    }

    const booking = await Booking.findOne({ confirmationId });

    if (!booking) {
        throw new apierror("Booking not found", 404);
    }

    if (booking.patientId.toString() !== req.user._id.toString()) {
        throw new apierror("You are not authorized to reschedule this booking", 403);
    }

    if (booking.status === "cancelled" || booking.status === "completed") {
        throw new apierror(`Cannot reschedule a ${booking.status} booking`, 400);
    }

    if (booking.doctorId) {
        const newScheduleSlot = await Schedule.findOne({
            doctorId: booking.doctorId,
            date: new Date(appointmentDate),
            time: appointmentTime
        });

        if (!newScheduleSlot) {
            throw new apierror("The new slot is not available in doctor schedule", 404);
        }

        if (newScheduleSlot.isBooked) {
            throw new apierror("The new time slot is already booked", 409);
        }

        const oldScheduleSlot = await Schedule.findOne({
            doctorId: booking.doctorId,
            date: booking.appointmentDate,
            time: booking.appointmentTime
        });

        if (oldScheduleSlot) {
            oldScheduleSlot.isBooked = false;
            oldScheduleSlot.patient = null;
            await oldScheduleSlot.save();
        }

        newScheduleSlot.isBooked = true;
        newScheduleSlot.patient = req.user._id;
        await newScheduleSlot.save();
    }

    booking.appointmentDate = new Date(appointmentDate);
    booking.appointmentTime = appointmentTime;
    booking.status = booking.doctorId ? "pending" : "confirmed";
    await booking.save();

    return res.status(200).json({
        success: true,
        message: "Booking rescheduled successfully",
        booking
    });
});

// Get all incoming orders for the logged-in merchant's shop
const getMerchantOrders = asyncHandler(async (req, res) => {
    const shop = await Shop.findOne({ owner: req.user._id });

    if (!shop) {
        return res.status(200).json({
            success: true,
            total: 0,
            orders: []
        });
    }

    const orders = await Booking.find({ shopId: shop._id })
        .populate("patientId", "username email")
        .sort({ createdAt: -1 });

    return res.status(200).json({
        success: true,
        total: orders.length,
        orders
    });
});

// Update booking status (merchant only for their own shop's bookings)
const updateOrderStatus = asyncHandler(async (req, res) => {
    const { confirmationId } = req.params;
    const { status } = req.body || {};
    const allowedStatuses = ["pending", "confirmed", "completed", "cancelled"];

    if (!allowedStatuses.includes(status)) {
        throw new apierror("Invalid booking status", 400);
    }

    const shop = await Shop.findOne({ owner: req.user._id });
    if (!shop) {
        throw new apierror("Merchant shop not found", 404);
    }

    const booking = await Booking.findOne({ confirmationId });
    if (!booking) {
        throw new apierror("Booking not found", 404);
    }

    if (!booking.shopId || booking.shopId.toString() !== shop._id.toString()) {
        throw new apierror("You are not authorized to update this order", 403);
    }

    booking.status = status;
    await booking.save();

    return res.status(200).json({
        success: true,
        message: `Order status updated to ${status}`,
        booking
    });
});

export {
    createBooking,
    getBookingByConfirmationId,
    getMyBookings,
    cancelBooking,
    rescheduleBooking,
    getMerchantOrders,
    updateOrderStatus
};