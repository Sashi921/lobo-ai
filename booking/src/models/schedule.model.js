import mongoose
 from "mongoose";

 const scheduleSchema = new mongoose.Schema({

    doctorId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "Doctor",
        required: true,
    },
    date:{
        type: Date,
        required: true,
    },
    time:{
        type: String,
        required: true,},
    isBooked:{
        type: Boolean,
        default: false,},
    patient:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
    }
 })
 export const Schedule = mongoose.model('Schedule', scheduleSchema);