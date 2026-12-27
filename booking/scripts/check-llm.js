import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

const key = process.env.GEMINI_API_KEY;

if (!key) {
    console.error("GEMINI_API_KEY is missing in .env");
    process.exit(1);
}

const preferredModels = [
    process.env.GEMINI_MODEL,
    "gemini-1.5-flash-latest",
    "gemini-1.5-flash",
    "gemini-2.0-flash",
    "gemini-2.0-flash-exp"
].filter(Boolean);

const genAI = new GoogleGenerativeAI(key);

const normalizeModelName = (name) => String(name || "").replace(/^models\//, "").trim();

const tryModel = async (modelName) => {
    const normalized = normalizeModelName(modelName);
    const model = genAI.getGenerativeModel({ model: normalized });
    const result = await model.generateContent("Reply with exactly: LLM_OK");
    const text = String(result?.response?.text?.() || "").trim();

    return { model: normalized, text };
};

const listGenerateModels = async () => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`;
    const res = await fetch(url);
    const data = await res.json();

    if (!Array.isArray(data?.models)) return [];

    return data.models
        .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
        .map((m) => normalizeModelName(m.name));
};

(async () => {
    const tried = [];

    for (const candidate of preferredModels) {
        try {
            const out = await tryModel(candidate);
            console.log("LLM_CHECK=PASS");
            console.log(`MODEL=${out.model}`);
            console.log(`REPLY=${out.text}`);
            process.exit(0);
        } catch (error) {
            tried.push({ model: normalizeModelName(candidate), error: error?.message || String(error) });
        }
    }

    let discovered = [];
    try {
        discovered = await listGenerateModels();
    } catch (error) {
        // Keep going; we will print tried model failures.
    }

    for (const candidate of discovered) {
        if (preferredModels.map(normalizeModelName).includes(candidate)) continue;

        try {
            const out = await tryModel(candidate);
            console.log("LLM_CHECK=PASS");
            console.log(`MODEL=${out.model}`);
            console.log(`REPLY=${out.text}`);
            process.exit(0);
        } catch (error) {
            tried.push({ model: candidate, error: error?.message || String(error) });
        }
    }

    console.error("LLM_CHECK=FAIL");
    console.error("Tried models:");
    for (const item of tried.slice(0, 8)) {
        console.error(`- ${item.model}: ${item.error}`);
    }

    if (discovered.length > 0) {
        console.error("Available models from API (generateContent):");
        for (const model of discovered.slice(0, 10)) {
            console.error(`- ${model}`);
        }
    }

    process.exit(1);
})();
