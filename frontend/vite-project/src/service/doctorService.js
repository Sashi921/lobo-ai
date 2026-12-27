import { request } from "./api.js";

export const searchDoctors = async ({ disease = "", message = "" } = {}) => {
  const params = new URLSearchParams();

  if (disease) {
    params.set("disease", disease);
  }

  if (message) {
    params.set("message", message);
  }

  const query = params.toString();
  return request(`/api/schedule/find-doctors${query ? `?${query}` : ""}`, {
    auth: false
  });
};

export const createDoctorProfile = async (payload) => {
  return request("/api/doctors/doctor-auth", {
    method: "POST",
    body: payload
  });
};

export const getMySchedule = async () => {
  return request("/api/schedule/schedule");
};

export const addScheduleSlot = async (payload) => {
  return request("/api/schedule/schedule-dates", {
    method: "POST",
    body: payload
  });
};

export const getDoctorAppointments = async (doctorId) => {
  return request(`/api/doctors/${doctorId}/appointments`);
};
