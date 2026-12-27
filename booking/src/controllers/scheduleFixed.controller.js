import { Schedule } from "../models/schedule.model.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Doctor } from "../models/Doctor.model.js";

const SPECIALIZATION_KEYWORDS = {
    Cardiology: ["heart", "cardio", "chest pain", "bp"],
    Dermatology: ["skin", "rash", "acne", "allergy"],
    Orthopedics: ["bone", "joint", "knee", "back pain", "fracture"],
    Neurology: ["headache", "migraine", "nerve", "seizure"],
    Pediatrics: ["child", "kid", "baby", "pediatric"]
};

const detectSpecializationFromMessage = (message = "") => {
    const text = String(message).toLowerCase();

    for (const [specialization, keywords] of Object.entries(SPECIALIZATION_KEYWORDS)) {
        if (keywords.some((keyword) => text.includes(keyword))) {
            return specialization;
        }
    }

    return null;
};

const getmyschedule = asyncHandler(async(req,res)=>{

    const doctorid = req.user._id;
    if(!doctorid){
        return res.status(400).json({message: "Doctor ID is required"});
    }
    const doctor = await Doctor.findOne({userId: doctorid});
    if (!doctor) {
        return res.status(404).json({ message: "Doctor profile not found" });
    }
    const schedule = await Schedule.find({ doctorId: doctor._id }).sort({ date: 1, time: 1 });
    const slots = schedule.map((slot) => ({
        id: slot._id,
        doctorId: slot.doctorId,
        date: slot.date ? slot.date.toISOString().split("T")[0] : null,
        time: slot.time,
        isBooked: slot.isBooked,
        patient: slot.patient
    }));

    return res.status(200).json({
        success: true,
        total: slots.length,
        schedule: slots
    });
})

const schedulemydates = asyncHandler(async(req,res)=>{
    const doctorid = req.user._id;
    if(!doctorid){
        return res.status(400).json({message: "Doctor ID is required"});
    }
    const {date,time} = req.body;
    if(!date || !time){
        return res.status(400).json({message: "Date and time are required"});
    }
    const doctor = await Doctor.findOne({userId: doctorid});
    if (!doctor) {
        return res.status(404).json({ message: "Doctor profile not found" });
    }
    const existing = await Schedule.findOne({
  doctorId: doctor._id,
  date: new Date(date),
  time
});

if (existing) {
  return res.status(409).json({ message: "This slot already exists" });
}
    const schedule = await Schedule.create({
        doctorId: doctor._id,
        date: new Date(date),
        time

    })

    return res.status(201).json({
        success: true,
        message: "Schedule created successfully",
        schedule
    });
})

const findDoctorSchedules = asyncHandler(async(req,res)=>{
    const { disease, message } = req.query;

    const specialization = disease || detectSpecializationFromMessage(message);

    if(!specialization){
        return res.status(400).json({
            message: "Provide disease or message to detect specialization"
        });
    }

    const doctors = await Doctor.find({
        specialization: { $regex: `^${specialization}$`, $options: "i" }
    });

    if (doctors.length === 0) {
        return res.status(404).json({
            message: `No doctors found for specialization: ${specialization}`
        });
    }

    const doctorIds = doctors.map((doctor) => doctor._id);
    const schedules = await Schedule.find({ doctorId: { $in: doctorIds }, isBooked: false })
        .populate("doctorId", "name specialization email phone timezone")
        .sort({ date: 1, time: 1 });

    const slots = schedules.map((slot) => ({
        id: slot._id,
        doctorId: slot.doctorId,
        date: slot.date ? slot.date.toISOString().split("T")[0] : null,
        time: slot.time,
        isBooked: slot.isBooked,
        patient: slot.patient
    }));

    return res.status(200).json({
        success: true,
        specialization,
        totalDoctors: doctors.length,
        totalSlots: slots.length,
        schedules: slots
    });

})
// const availableSlots = asyncHandler(async(req,res)=>{
    // const 

export { getmyschedule, schedulemydates, findDoctorSchedules }