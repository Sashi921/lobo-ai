import { Router } from "express";
import {
    createBooking,
    getBookingByConfirmationId,
    getMyBookings,
    cancelBooking,
    rescheduleBooking,
    getMerchantOrders,
    updateOrderStatus
} from "../controllers/booking.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";
const router = Router();

router.route('/create-booking').post(verifyJWT, createBooking);
router.route('/booking/:confirmationId').get(getBookingByConfirmationId);
router.route('/my-bookings').get(verifyJWT, getMyBookings);
router.route('/merchant-orders').get(verifyJWT, getMerchantOrders);

router.route('/booking/:confirmationId/cancel').post(verifyJWT, cancelBooking);
router.route('/booking/:confirmationId/reschedule').post(verifyJWT, rescheduleBooking);
router.route('/booking/:confirmationId/status').patch(verifyJWT, updateOrderStatus);

export default router;