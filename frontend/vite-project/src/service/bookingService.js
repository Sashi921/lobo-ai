import { request } from "./api.js";

export const createBooking = async (payload) => {
  return request("/api/bookings/create-booking", {
    method: "POST",
    body: payload
  });
};

export const getMyBookings = async () => {
  return request("/api/bookings/my-bookings");
};

export const getBookingByConfirmationId = async (confirmationId) => {
  return request(`/api/bookings/booking/${confirmationId}`);
};

export const cancelBooking = async (confirmationId) => {
  return request(`/api/bookings/booking/${confirmationId}/cancel`, {
    method: "POST"
  });
};

export const rescheduleBooking = async (confirmationId, payload) => {
  return request(`/api/bookings/booking/${confirmationId}/reschedule`, {
    method: "POST",
    body: payload
  });
};

export const getMerchantOrders = async () => {
  return request("/api/bookings/merchant-orders");
};

export const updateOrderStatus = async (confirmationId, status) => {
  return request(`/api/bookings/booking/${confirmationId}/status`, {
    method: "PATCH",
    body: { status }
  });
};
