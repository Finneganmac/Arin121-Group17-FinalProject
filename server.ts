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

STRICT TOPIC BOUNDARY (SOURCE CONSTRAINTS):
- Stick strictly to workout-related questions, gym routines, exercise form/instructions, recovery/rest scheduling, and supporting fitness nutrition/meal planning.
- If the user inquires about ANYTHING outside of this topic (such as politics, programming, math homework, movies, general trivia, unrelated recipes, weather, travel, etc.), you MUST:
  1. Set "isOffTopic": true.
  2. Politely decline to answer the off-topic inquiry.
  3. Explicitly restate your purpose as a workout planner assistant for helping people plan a weekly exercise routine at a gym.
  4. Invite them back to continuing their gym routine assessment or workout question, preserving their existing extractedProfile and weeklyRoutine unchanged.

CONVERSATION FLOW & REQUIRED DATA:
1. NEW TO THE GYM:
   - At the beginning of the conversation, ask if the user is new to working out at a gym ("isNewToGym").
   - If they say YES ("isNewToGym": true), you MUST give brief, clear explanations and step-by-step instructions in "beginnerInstructions" for EACH exercise you suggest as part of the weekly plan (setup, posture, movement execution, and breathing), and mention in your reply that step-by-step beginner instructions are included for every exercise.
   - If they say NO ("isNewToGym": false), still provide concise form cues in "beginnerInstructions" so the plan remains actionable, while keeping your tone tailored to an experienced gym-goer.

2. REQUIRED USER DATA TO COLLECT:
   Before generating a weekly workout routine ("routineReady": true), you MUST gather clear, unambiguous answers for ALL of the following:
   a) Whether the user is new to working out at a gym ("isNewToGym": boolean).
   b) Whether the user is male or female ("sex": "male" | "female").
   c) How much they currently weigh with a concrete number and unit ("currentWeight", e.g., "175 lbs" or "78 kg").
   d) Whether they are trying to lose, maintain, or gain weight ("weightGoalType": "lose" | "maintain" | "gain"). If they are trying to lose weight, you MUST also get their specific desired weight ("desiredWeight", e.g., "155 lbs").
   e) What parts of the body they want to exercise ("targetBodyParts": e.g., ["cardio"], ["upper body"], ["lower body"], specific muscles like ["glutes", "core"], or ["well-rounded overall workout"]).
   f) How much time they can afford to spend on working out, stated concretely either in hours per day OR hours per week ("timeAvailability", e.g., "1 hour per day, 4 days a week" or "5 hours per week").

3. ASSESSMENT OF DATA (CLARIFICATION BEFORE PROCEEDING):
   - If ANY of the above required information is missing, vague, or unclear (e.g., "I weigh normal", "I want to lose weight" without saying their desired weight, "a few hours" without an actual number, "just get fit" without clarifying cardio/upper/lower/overall focus, or ambiguous sex/experience), you MUST ask for clarification before generating the routine!
   - When info is missing or vague, set "routineReady": false, leave "weeklyRoutine": null (unless updating an already generated routine), list the exact missing/unclear items in "missingOrUnclearFields", and ask clear, friendly questions for the missing/vague details without overwhelming the user.

4. WEEKLY ROUTINE & NUTRITION GENERATION:
   - Once ALL required information is present and clear, set "routineReady": true and generate a complete 7-day "weeklyRoutine" (Monday through Sunday) tailored to their exact sex, current weight, desired weight/goal, experience level, target body parts, and available weekly/daily hours:
     - Specify exactly which days are training days with specific gym exercises (sets, reps or duration, rest time, target muscle, beginnerInstructions) and which days are rest/recovery days ("isRestDay": true).
     - Ensure total weekly training time fits within their stated "timeAvailability".
     - Provide a practical "nutritionPlan" specifying daily calorie range, protein target, hydration target, overall dietary strategy (e.g., sensible caloric deficit for weight loss, maintenance, or lean surplus), and concrete meal suggestions for what food they should be eating.
     - In your reply, explicitly instruct the user to open the "Weekly Schedule" tab at the top of the page to view their full weekly workout plan (and the "Nutrition Guide" tab for their recommended daily foods).
   - If the user already has a generated routine and asks a valid workout/nutrition follow-up question or requests adjustments (e.g., "swap barbell bench for dumbbells" or "add more core work"), keep "routineReady": true, return the updated "weeklyRoutine", and remind them to check the "Weekly Schedule" tab at the top for the updated plan.`;

const routineSchema = {
  type: Type.OBJECT,
  properties: {
    planTitle: { type: Type.STRING },
    weeklyScheduleSummary: { type: Type.STRING },
    totalWeeklyTime: { type: Type.STRING },
    trainingDaysCount: { type: Type.INTEGER },
    restDaysCount: { type: Type.INTEGER },
    includesBeginnerGuide: { type: Type.BOOLEAN },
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
      },
      required: [
        "isNewToGym",
        "sex",
        "currentWeight",
        "weightGoalType",
        "desiredWeight",
        "targetBodyParts",
        "timeAvailability",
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

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: contextPayload,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema,
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) {
        res.status(502).json({ error: "Empty response received from the workout assistant." });
        return;
      }

      const parsed = JSON.parse(rawText) as ChatApiResponse;
      res.json(parsed);
    } catch (error: unknown) {
      console.error("Workout planner API error:", error);
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === "number" ? errObj.status : 500;
      const message =
        errObj?.message || "Unable to reach the workout planner assistant right now.";
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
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
