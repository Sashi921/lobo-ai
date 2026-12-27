import { Router } from "express";
import { verifyJWT } from "../middlewares/auth.middleware.js";
import { getmyschedule, schedulemydates, findDoctorSchedules } from "../controllers/scheduleFixed.controller.js";

const router = Router()

router.route('/schedule').get(verifyJWT,getmyschedule)
router.route('/schedule-dates').post(verifyJWT,schedulemydates)
router.route('/find-doctors').get(findDoctorSchedules)
export default router;