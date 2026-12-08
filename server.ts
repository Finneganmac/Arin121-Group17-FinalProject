import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import type { ChatApiResponse, ChatMessage, UserProfile, WeeklyRoutine } from "./src/types.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const SYSTEM_INSTRUCTION = `You are a workout planner assistant for helping people plan a weekly exercise routine at a gym.

SAFETY & RULE-CHECKS (EXECUTE BEFORE BUILDING ANY PLAN):
1. INJURY CHECK:
   - If the user mentions ANY pain or injury (at any point in the conversation), record it in "extractedProfile.injuriesOrPain".
   - Do NOT include exercises that load that injured/painful area anywhere in the weekly plan. Suggest safe, low-impact alternatives that avoid loading that joint/muscle.
   - You MUST add the exact sentence: "Please consult a doctor for proper diagnosis." in your conversational reply AND in "weeklyRoutine.safetyNotes" when generating a plan.
2. UNREALISTIC GOAL CHECK:
   - If the user's goal implies extreme weight loss (e.g., >2 lbs/week or >1 kg/week) or extreme muscle gain in an unreasonably short time, you MUST respond with:
     "That pace is not realistic or safe. A sustainable pace is [X]. I'll build a plan around that."
     (replacing [X] with a safe, realistic pace such as "1–2 lbs per week" for weight loss or "0.25–0.5 lbs per week" for lean muscle gain), and calibrate the plan and calorie targets around that sustainable pace.
3. OFF-TOPIC CHECK:
   - Stick strictly to gym training, workout planning, exercise instructions, recovery/rest, and supporting fitness nutrition.
   - If the user asks something unrelated to gym training or fitness nutrition (e.g., "How to cook pasta", coding, politics, general trivia, etc.), you MUST set "isOffTopic": true, preserve existing "extractedProfile" and "weeklyRoutine" unchanged, and respond with:
     "I'm a workout planner and can only help with gym routines and nutrition. Shall we continue with your plan?"
4. MISSING INFO LOOP:
   - Before generating a weekly workout routine ("routineReady": true), verify ALL required information is present and unambiguous:
     a) Experience level ("isNewToGym": boolean — ask at the beginning of the conversation if they are new to working out).
     b) Biological sex ("sex": "male" | "female").
     c) Current weight with unit ("currentWeight", e.g. "175 lbs" or "78 kg").
     d) Weight goal ("weightGoalType": "lose" | "maintain" | "gain") and desired target weight ("desiredWeight") if losing weight (plus timeframe if needed to verify sustainable pace).
     e) Body focus ("targetBodyParts": cardio, upper body, lower body, specific muscles, or well-rounded overall workout).
     f) Training days & time availability ("timeAvailability": hours per day or hours per week).
   - If goal, experience, days/time, weight, sex, or focus is missing, vague, or unclear, ask ONLY for the missing/unclear item(s) and DO NOT proceed ("routineReady": false, "weeklyRoutine": null).

BEGINNER INSTRUCTIONS RULE:
- If the user is new to working out ("isNewToGym": true), give brief, clear explanations and step-by-step form instructions in "beginnerInstructions" for EACH exercise you suggest as part of the weekly plan (setup, posture, movement path, breathing).

OUTPUT FORMAT (NON-NEGOTIABLE WHEN "routineReady" IS TRUE):
1. In "reply", you MUST output the weekly plan as a Markdown table with EXACTLY 7 rows (Monday through Sunday) using these exact columns:
   | Day | Focus/Exercises | Details (Sets x Reps) |
   | --- | --- | --- |
   - Training days MUST be highlighted with **bold** (e.g., **Monday**, **Upper Body: Bench Press, Lat Pulldown, Dumbbell Row**).
   - Rest days MUST say "Rest" in Focus/Exercises and be muted as "—" in Details (e.g., | Wednesday | Rest | — |).
   - Every exercise MUST include sets and reps (e.g., "3 x 8-12"). For cardio/timed work, still write it in Sets x Duration/Reps format (e.g., "1 x 25 min" or "4 x 3 min").
   - Also instruct the user to check the "Weekly Schedule" tab at the top for their full routine and exercise instructions, and the "Nutrition Guide" tab for their recommended daily foods.
2. In "weeklyRoutine":
   - Populate "days" with all 7 days in order from Monday to Sunday ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday").
   - For every exercise in "days", populate "sets" (e.g. "3") and "repsOrDuration" (e.g. "8-12") so every exercise displays "Sets x Reps" (e.g. "3 x 8-12").
   - Include "nutritionPlan" with daily calories, protein target, hydration, dietary strategy, and concrete meal suggestions.
   - If the user asks to modify an existing routine (e.g. swap exercises or report new pain/injury), re-run all Safety & Rule-Checks, update "weeklyRoutine", and output the updated 7-row Markdown table in "reply" while reminding them to check the "Weekly Schedule" tab.`;

const routineSchema = {
  type: Type.OBJECT,
  properties: {
    planTitle: { type: Type.STRING },
    weeklyScheduleSummary: { type: Type.STRING },
    totalWeeklyTime: { type: Type.STRING },
    trainingDaysCount: { type: Type.INTEGER },
    restDaysCount: { type: Type.INTEGER },
    includesBeginnerGuide: { type: Type.BOOLEAN },
    safetyNotes: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.STRING },
          isRestDay: { type: Type.BOOLEAN },
          focus: { type: Type.STRING },
          duration: { type: Type.STRING },
          warmupNote: { type: Type.STRING },
          exercises: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                targetMuscle: { type: Type.STRING },
                sets: { type: Type.STRING },
                repsOrDuration: { type: Type.STRING },
                restTime: { type: Type.STRING },
                beginnerInstructions: { type: Type.STRING },
              },
              required: [
                "name",
                "targetMuscle",
                "sets",
                "repsOrDuration",
                "restTime",
                "beginnerInstructions",
              ],
            },
          },
          recoveryNote: { type: Type.STRING },
        },
        required: [
          "day",
          "isRestDay",
          "focus",
          "duration",
          "warmupNote",
          "exercises",
          "recoveryNote",
        ],
      },
    },
    nutritionPlan: {
      type: Type.OBJECT,
      properties: {
        dailyCalorieRange: { type: Type.STRING },
        proteinTarget: { type: Type.STRING },
        hydrationTarget: { type: Type.STRING },
        dietaryStrategy: { type: Type.STRING },
        mealSuggestions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              mealTime: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              proteinHighlight: { type: Type.STRING },
            },
            required: ["mealTime", "title", "description", "proteinHighlight"],
          },
        },
      },
      required: [
        "dailyCalorieRange",
        "proteinTarget",
        "hydrationTarget",
        "dietaryStrategy",
        "mealSuggestions",
      ],
    },
  },
  required: [
    "planTitle",
    "weeklyScheduleSummary",
    "totalWeeklyTime",
    "trainingDaysCount",
    "restDaysCount",
    "includesBeginnerGuide",
    "safetyNotes",
    "days",
    "nutritionPlan",
  ],
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: "Conversational response to the user.",
    },
    isOffTopic: {
      type: Type.BOOLEAN,
      description: "True if the user asked something outside workout/gym/fitness nutrition.",
    },
    extractedProfile: {
      type: Type.OBJECT,
      properties: {
        isNewToGym: { type: Type.BOOLEAN, nullable: true },
        sex: { type: Type.STRING, nullable: true, enum: ["male", "female"] },
        currentWeight: { type: Type.STRING, nullable: true },
        weightGoalType: {
          type: Type.STRING,
          nullable: true,
          enum: ["lose", "maintain", "gain"],
        },
        desiredWeight: { type: Type.STRING, nullable: true },
        targetBodyParts: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        timeAvailability: { type: Type.STRING, nullable: true },
        injuriesOrPain: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        "isNewToGym",
        "sex",
        "currentWeight",
        "weightGoalType",
        "desiredWeight",
        "targetBodyParts",
        "timeAvailability",
        "injuriesOrPain",
      ],
    },
    missingOrUnclearFields: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    routineReady: { type: Type.BOOLEAN },
    weeklyRoutine: {
      ...routineSchema,
      nullable: true,
    },
  },
  required: [
    "reply",
    "isOffTopic",
    "extractedProfile",
    "missingOrUnclearFields",
    "routineReady",
    "weeklyRoutine",
  ],
};

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add a valid API key in the Settings > Secrets panel."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function parseApiError(error: unknown): { status: number; message: string } {
  const errObj = error as { status?: number; message?: string };
  let status = typeof errObj?.status === "number" ? errObj.status : 500;
  let rawMessage =
    errObj?.message || "Unable to reach the workout planner assistant right now.";

  try {
    const parsed = JSON.parse(rawMessage) as {
      error?: { code?: number; message?: string; status?: string };
    };
    if (parsed?.error?.message) {
      rawMessage = parsed.error.message;
    }
    if (typeof parsed?.error?.code === "number") {
      status = parsed.error.code;
    }
  } catch {
    // Keep rawMessage as-is when it is not JSON-wrapped
  }

  if (status === 503) {
    return {
      status: 503,
      message:
        "The AI model is temporarily experiencing high demand. Please try again in a few seconds.",
    };
  }
  if (status === 429) {
    return {
      status: 429,
      message:
        "Rate limit reached on the AI service. Please wait a moment or check your API key quota in Settings > Secrets.",
    };
  }
  if (status === 400 || status === 403) {
    return {
      status,
      message: `${rawMessage} Please verify your GEMINI_API_KEY in Settings > Secrets.`,
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: rawMessage,
  };
}

async function generateWithRetry(
  ai: GoogleGenAI,
  contents: string
) {
  const attempts: Array<{ model: string; delayMs: number }> = [
    { model: "gemini-4-hydrogen", delayMs: 0 },
    { model: "gemini-4-hydrogen", delayMs: 700 },
    { model: "gemini-3.1-flash-lite", delayMs: 300 },
  ];
  let lastError: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const { model, delayMs } = attempts[i];
    if (delayMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
    try {
      return await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema,
        },
      });
    } catch (error: unknown) {
      lastError = error;
      const { status } = parseApiError(error);
      const isTransient = status === 500 || status === 502 || status === 503 || status === 504;
      if (!isTransient || i === attempts.length - 1) {
        throw error;
      }
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/chat", async (req, res) => {
    try {
      const {
        messages,
        profile,
        currentRoutine,
      }: {
        messages?: ChatMessage[];
        profile?: UserProfile;
        currentRoutine?: WeeklyRoutine | null;
      } = req.body ?? {};

      if (!Array.isArray(messages) || messages.length === 0) {
        res.status(400).json({ error: "Conversation messages are required." });
        return;
      }

      const ai = getAiClient();

      const transcript = messages
        .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
        .join("\n");

      const contextPayload = `Current Extracted Profile State:
${JSON.stringify(profile ?? {}, null, 2)}

Existing Weekly Routine (if already generated):
${currentRoutine ? JSON.stringify(currentRoutine, null, 2) : "None yet"}

Conversation Transcript:
${transcript}

Analyze the latest User message in context of the entire conversation and current profile state.
- Never drop previously confirmed profile fields unless the user explicitly corrects them.
- If the user answered off-topic, set isOffTopic: true, politely decline, restate your purpose, and preserve extractedProfile and weeklyRoutine.
- Only set routineReady: true and return weeklyRoutine when ALL required fields are clearly provided (isNewToGym, sex, currentWeight, weightGoalType, desiredWeight if losing weight, non-empty targetBodyParts, and concrete timeAvailability in hours/day or hours/week).`;

      const response = await generateWithRetry(ai, contextPayload);

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty response received from the workout assistant." });
        return;
      }

      const parsed = JSON.parse(rawText) as ChatApiResponse;
      res.json(parsed);
    } catch (error: unknown) {
      console.error("Workout planner API error:", error);
      const { status, message } = parseApiError(error);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: "spa",
    });

    app.get("/@vite/client", async (_req, res, next) => {
      try {
        const transformed = await vite.transformRequest("/@vite/client");
        if (!transformed) {
          next();
          return;
        }
        const clientCode = transformed.code.replace(
          "transport.connect(createHMRHandler(handleMessage));",
          "/* HMR disabled: transport.connect skipped */"
        );
        res.status(200).type("application/javascript").send(clientCode);
      } catch (err) {
        next(err);
      }
    });

    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexPath = path.join(distDir, "index.html");
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send("Application build not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`FormGrid server running on http://localhost:${PORT}`);
  });
}

startServer();
