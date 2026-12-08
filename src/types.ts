export type BiologicalSex = "male" | "female";
export type WeightGoalType = "lose" | "maintain" | "gain";

export interface UserProfile {
  isNewToGym: boolean | null;
  sex: BiologicalSex | null;
  currentWeight: string | null;
  weightGoalType: WeightGoalType | null;
  desiredWeight: string | null;
  targetBodyParts: string[];
  timeAvailability: string | null;
  injuriesOrPain: string[];
}

export interface ExerciseItem {
  name: string;
  targetMuscle: string;
  sets: string;
  repsOrDuration: string;
  restTime: string;
  beginnerInstructions: string;
}

export interface WorkoutDay {
  day: string;
  isRestDay: boolean;
  focus: string;
  duration: string;
  warmupNote: string;
  exercises: ExerciseItem[];
  recoveryNote: string;
}

export interface MealSuggestion {
  mealTime: string;
  title: string;
  description: string;
  proteinHighlight: string;
}

export interface NutritionPlan {
  dailyCalorieRange: string;
  proteinTarget: string;
  hydrationTarget: string;
  dietaryStrategy: string;
  mealSuggestions: MealSuggestion[];
}

export interface WeeklyRoutine {
  planTitle: string;
  weeklyScheduleSummary: string;
  totalWeeklyTime: string;
  trainingDaysCount: number;
  restDaysCount: number;
  includesBeginnerGuide: boolean;
  safetyNotes: string[];
  days: WorkoutDay[];
  nutritionPlan: NutritionPlan;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  isOffTopic?: boolean;
  timestamp: string;
}

export interface ChatApiResponse {
  reply: string;
  isOffTopic: boolean;
  extractedProfile: UserProfile;
  missingOrUnclearFields: string[];
  routineReady: boolean;
  weeklyRoutine: WeeklyRoutine | null;
}
