import { asyncHandler } from "../utils/asyncHandler.js";
import { findDoctorsAndSchedulesBySpecialization } from "../services/doctorSearch.service.js";

const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_GROQ_MODEL = "llama-3.3-70b-versatile";

const groqChat = async ({ messages, temperature = 0.3 }) => {
    if (!process.env.GROQ_API_KEY) {
        throw new Error("GROQ_API_KEY is not set");
    }

    const response = await fetch(GROQ_API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.GROQ_API_KEY}`
        },
        body: JSON.stringify({
            model: process.env.GROQ_MODEL || DEFAULT_GROQ_MODEL,
            messages,
            temperature
        })
    });

    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Groq API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data?.choices?.[0]?.message?.content?.trim() || "";
};

// Basic keyword map for MVP (you can expand anytime)
const SPECIALIZATION_KEYWORDS = {
    Cardiology: ["heart", "cardio", "chest pain", "bp"],
    Dermatology: ["skin", "rash", "acne", "allergy"],
    Orthopedics: ["bone", "joint", "knee", "knee joint", "joint pain", "back pain", "fracture", "arthritis", "arthritic"],
    Rheumatology: ["arthritis", "arthritic", "joint inflammation", "joint swelling"],
    Neurology: ["headache", "migraine", "nerve", "seizure"],
    Pediatrics: ["child", "kid", "baby", "pediatric"]
};

const detectSpecialization = (message = "") => {
    const text = message.toLowerCase();

    for (const [specialization, keywords] of Object.entries(SPECIALIZATION_KEYWORDS)) {
        if (keywords.some((k) => text.includes(k))) {
            return specialization;
        }
    }
    return null;
};

const detectTimePreference = (message = "") => {
    const text = message.toLowerCase();

    if (text.includes("morning")) return "morning";
    if (text.includes("afternoon")) return "afternoon";
    if (text.includes("evening")) return "evening";
    return null;
};

const AFFIRMATIVE_PATTERNS = /^(yes|yeah|yep|sure|ok|okay|please do|book it|confirm|do it|go ahead)\b/i;

const isAffirmativeMessage = (message = "") => AFFIRMATIVE_PATTERNS.test(String(message).trim());

const extractConversationContext = (messages = []) => {
    const context = {
        specialization: null,
        timePreference: null
    };

    for (const entry of messages) {
        const text = String(entry?.content || entry?.text || "");
        if (!text) continue;

        if (!context.specialization) {
            context.specialization = detectSpecialization(text);
        }

        if (!context.timePreference) {
            context.timePreference = detectTimePreference(text);
        }
    }

    return context;
};

const chatAssistant = asyncHandler(async (req, res) => {
    const { message, messages = [] } = req.body || {};

    if (!message || typeof message !== "string") {
        return res.status(400).json({ success: false, message: "message is required" });
    }

    const conversationContext = extractConversationContext(Array.isArray(messages) ? messages : []);
    const isAffirmative = isAffirmativeMessage(message);
    const conversationText = Array.isArray(messages)
        ? messages.map((entry) => String(entry?.content || entry?.text || "")).join(" ")
        : "";
    const specialization = detectSpecialization(message)
        || (isAffirmative ? conversationContext.specialization : null)
        || detectSpecialization(conversationText);
    const timePreference = detectTimePreference(message)
        || (isAffirmative ? conversationContext.timePreference : null)
        || detectTimePreference(conversationText);

    if (!specialization) {
        const prompt = `You are a medical appointment booking assistant.
User said: "${message}"
You could not detect any medical specialization from this message.
Write a short, friendly reply (1-2 sentences) asking the user to describe their symptoms or which type of doctor they need.`;

        const aiReply = await groqChat({
            messages: [
                { role: "system", content: "You are a medical appointment booking assistant." },
                { role: "user", content: prompt }
            ]
        });

        return res.status(200).json({
            success: true,
            intent: "unknown",
            reply: aiReply
        });
    }

    const { doctors, slots: matches } = await findDoctorsAndSchedulesBySpecialization({
        specialization,
        onlyAvailable: true,
        includeOnlyActiveDoctors: true,
        timePreference
    });

    if (doctors.length === 0) {
        const prompt = `You are a medical appointment booking assistant.
User said: "${message}"
Detected specialization: ${specialization}
Time preference: ${timePreference || "not specified"}

No matching doctors or slots were found in the database.
Write a short, friendly reply (1-2 sentences) that still helps the user.
Do not diagnose. Suggest the most relevant next step, such as trying a general doctor, another related specialty, or a different time.`;

        const aiReply = await groqChat({
            messages: [
                { role: "system", content: "You are a medical appointment booking assistant." },
                { role: "user", content: prompt }
            ]
        });

        return res.status(200).json({
            success: true,
            intent: "find_doctor",
            specialization,
            timePreference,
            matches: [],
            reply: aiReply || `I could not find any ${specialization} doctors right now. Try a general physician or another related specialty.`
        });
    }

    const prompt = `You are a medical appointment booking assistant.
User said: "${message}"
Detected specialization: ${specialization}
Time preference: ${timePreference || "not specified"}
Available slots (top 5): ${JSON.stringify(matches.slice(0, 5), null, 2)}

Write a short, friendly reply (2-3 sentences) telling the user what you found.
Mention the doctor names and available dates if slots exist.
Do not diagnose. Only help with scheduling.`;

    const aiReply = await groqChat({
        messages: [
            { role: "system", content: "You are a medical appointment booking assistant." },
            { role: "user", content: prompt }
        ]
    });

    return res.status(200).json({
        success: true,
        intent: "find_doctor",
        specialization,
        timePreference,
        totalDoctors: doctors.length,
        totalSlots: matches.length,
        matches,
        reply: aiReply
    });
});

export { chatAssistant };