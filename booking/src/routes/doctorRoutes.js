import { Router } from "express";
import { createDoctor, getAppointments } from "../controllers/doctor.controller.js";
import { verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.route("/doctor-auth").post(verifyJWT, createDoctor);
router.route("/:doctorId/appointments").get(verifyJWT, getAppointments);

export default router;
