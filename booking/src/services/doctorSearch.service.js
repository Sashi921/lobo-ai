import { Doctor } from "../models/Doctor.model.js";
import { Schedule } from "../models/schedule.model.js";

const filterByTimePreference = (slots, timePreference) => {
    if (!timePreference) return slots;

    return slots.filter((slot) => {
        const hour = Number(String(slot.time).split(":")[0]);

        if (Number.isNaN(hour)) return true;
        if (timePreference === "morning") return hour >= 6 && hour < 12;
        if (timePreference === "afternoon") return hour >= 12 && hour < 17;
        if (timePreference === "evening") return hour >= 17 && hour <= 22;
        return true;
    });
};

const formatSlots = (schedules) => {
    return schedules.map((slot) => {
        const doctor = slot.doctorId && typeof slot.doctorId === "object" ? slot.doctorId : null;

        return {
            id: slot._id,
            doctorId: doctor?._id || slot.doctorId,
            doctorName: doctor?.name || null,
            specialization: doctor?.specialization || null,
            date: slot.date ? slot.date.toISOString().split("T")[0] : null,
            time: slot.time,
            isBooked: slot.isBooked,
            patient: slot.patient,
            timezone: doctor?.timezone || null
        };
    });
};

const findDoctorsAndSchedulesBySpecialization = async ({
    specialization,
    onlyAvailable = false,
    includeOnlyActiveDoctors = false,
    timePreference = null
}) => {
    const doctorQuery = {
        specialization: { $regex: `^${specialization}$`, $options: "i" }
    };

    if (includeOnlyActiveDoctors) {
        doctorQuery.isActive = true;
    }

    const doctors = await Doctor.find(doctorQuery).select("name specialization email phone timezone isActive");

    if (doctors.length === 0) {
        return { doctors: [], slots: [] };
    }

    const doctorIds = doctors.map((doctor) => doctor._id);
    const scheduleQuery = { doctorId: { $in: doctorIds } };

    if (onlyAvailable) {
        scheduleQuery.isBooked = false;
    }

    let schedules = await Schedule.find(scheduleQuery)
        .populate("doctorId", "name specialization email phone timezone")
        .sort({ date: 1, time: 1 });

    schedules = filterByTimePreference(schedules, timePreference);

    return {
        doctors,
        slots: formatSlots(schedules)
    };
};

export { findDoctorsAndSchedulesBySpecialization, filterByTimePreference };
