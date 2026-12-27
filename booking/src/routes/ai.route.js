import { Router } from "express";
import { chatAssistant } from "../controllers/ai.controller.js";

const router = Router();

router.route("/chat").post(chatAssistant);

export default router;
