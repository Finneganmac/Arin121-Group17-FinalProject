import { useState } from "react";
import { ChevronDown, ChevronUp, Dumbbell, Utensils } from "lucide-react";
import type { UserProfile, WeeklyRoutine, WorkoutDay } from "../types.ts";

interface RoutineWorkspaceProps {
  routine: WeeklyRoutine | null;
  profile: UserProfile;
  activeTab: "planner" | "schedule" | "nutrition";
  onSelectTab: (tab: "planner" | "schedule" | "nutrition") => void;
}

const HERO_IMAGE_URL = "/src/assets/images/gym_training_studio_1796583835880.jpg";

export function RoutineWorkspace({
  routine,
  profile,
  activeTab,
  onSelectTab,
}: RoutineWorkspaceProps) {
  const [imageError, setImageError] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [showAllDays, setShowAllDays] = useState(false);
  const [showFormNotesForExperienced, setShowFormNotesForExperienced] =
    useState(true);

  if (!routine) {
    return (
      <div className="flex-1 overflow-y-auto bg-slate-50 p-6 lg:p-10">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="aspect-[16/8] w-full bg-slate-900 relative overflow-hidden">
              {!imageError ? (
                <img
                  src={HERO_IMAGE_URL}
                  alt="Minimalist architectural gym studio with dumbbell rack and natural daylight"
                  referrerPolicy="no-referrer"
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 flex flex-col items-center justify-center text-slate-300 gap-3 p-6">
                  <Dumbbell className="w-10 h-10 text-slate-400" aria-hidden="true" />
                  <span className="text-sm font-medium text-slate-200">
                    FormGrid Gym Training Studio
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent flex items-end p-6 lg:p-8">
                <div className="max-w-2xl">
                  <h1 className="text-2xl lg:text-3xl font-semibold text-white tracking-tight text-balance">
                    {activeTab === "schedule"
                      ? "Your weekly schedule will appear here"
                      : activeTab === "nutrition"
                        ? "Your nutrition guide will appear here"
                        : "Build your weekly gym routine and meal plan"}
                  </h1>
                  <p className="mt-2 text-sm text-slate-200 leading-relaxed">
                    Answer a few quick questions with the workout coach to receive a structured 7-day gym split, rest days, exercise instructions, and daily nutrition targets.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-t border-slate-200">
              <div className="p-5">
                <div className="text-xs font-mono-num text-slate-400">01</div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                  Experience Check
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Beginners automatically get clear setup and form instructions for every suggested exercise.
                </p>
              </div>
              <div className="p-5">
                <div className="text-xs font-mono-num text-slate-400">02</div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                  Weight &amp; Targets
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Calibrated around whether you are male or female, current weight, and desired target weight.
                </p>
              </div>
              <div className="p-5">
                <div className="text-xs font-mono-num text-slate-400">03</div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                  Body Focus
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Choose cardio, upper body, lower body, specific muscle groups, or a balanced overall split.
                </p>
              </div>
              <div className="p-5">
                <div className="text-xs font-mono-num text-slate-400">04</div>
                <h3 className="mt-1 text-sm font-semibold text-slate-900">
                  Schedule &amp; Fuel
                </h3>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  Maps your daily/weekly hours into training days, recovery rest days, and what foods to eat.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isBeginner = Boolean(profile.isNewToGym || routine.includesBeginnerGuide);
  const showInstructions = isBeginner || showFormNotesForExperienced;
  const days = routine.days ?? [];
  const safeSelectedIndex =
    selectedDayIndex >= 0 && selectedDayIndex < days.length ? selectedDayIndex : 0;
  const visibleDays: WorkoutDay[] = showAllDays
    ? days
    : days[safeSelectedIndex]
      ? [days[safeSelectedIndex]]
      : [];

  if (activeTab === "planner") {
    return (
      <div className="flex-1 overflow-y-auto bg-slate-50 p-6 lg:p-10">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-4">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold text-emerald-700">
                Weekly Plan Ready
              </div>
              <h1 className="text-2xl font-semibold text-slate-900 tracking-tight text-balance">
                {routine.planTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono-num">
                  {routine.trainingDaysCount} Training Days
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  {routine.restDaysCount} Rest Days
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{routine.totalWeeklyTime}</span>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {routine.weeklyScheduleSummary}
            </p>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 leading-relaxed">
              Look under the{" "}
              <span className="font-semibold text-slate-900">
                Weekly Schedule
              </span>{" "}
              tab at the top to view your day-by-day workouts, rest days, and{" "}
              {isBeginner ? "step-by-step beginner instructions" : "form cues"}, or open{" "}
              <span className="font-semibold text-slate-900">
                Nutrition Guide
              </span>{" "}
              for daily food recommendations.
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectTab("schedule")}
                className="px-4 py-2.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Open Weekly Schedule
              </button>
              <button
                type="button"
                onClick={() => onSelectTab("nutrition")}
                className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
              >
                Open Nutrition Guide
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const showNutritionSection = activeTab === "nutrition";
  const showScheduleSection = activeTab === "schedule";

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6 lg:p-8 print:p-0 print:bg-white">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="space-y-1.5 max-w-2xl">
            <h1 className="text-xl lg:text-2xl font-semibold text-slate-900 tracking-tight text-balance">
              {routine.planTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono-num">
                {routine.trainingDaysCount} Training Days
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">
                {routine.restDaysCount} Rest Days
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-num">{routine.totalWeeklyTime}</span>
              {isBeginner && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-700 font-medium">
                    Beginner Form Instructions Included
                  </span>
                </>
              )}
            </div>
          </div>

          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            {routine.weeklyScheduleSummary}
          </p>
        </div>

        {showScheduleSection && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
              <div
                className="flex flex-wrap items-center gap-1.5"
                role="tablist"
                aria-label="Days of the week"
              >
                {days.map((dayObj, idx) => {
                  const isActive = !showAllDays && idx === safeSelectedIndex;
                  return (
                    <button
                      key={dayObj.day}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setShowAllDays(false);
                        setSelectedDayIndex(idx);
                      }}
                      className={`px-3 py-2 rounded-lg text-left border transition-colors cursor-pointer whitespace-nowrap ${
                        isActive
                          ? "bg-slate-900 border-slate-900 text-white"
                          : dayObj.isRestDay
                            ? "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                            : "bg-white border-slate-200 text-slate-900 hover:border-slate-300"
                      }`}
                    >
                      <div className="text-xs font-semibold">
                        {dayObj.day.slice(0, 3)}
                      </div>
                      <div
                        className={`text-[11px] font-mono-num ${
                          isActive ? "text-slate-300" : "text-slate-500"
                        }`}
                      >
                        {dayObj.isRestDay ? "Rest" : dayObj.duration}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                {!isBeginner && (
                  <button
                    type="button"
                    onClick={() =>
                      setShowFormNotesForExperienced((prev) => !prev)
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {showFormNotesForExperienced ? (
                      <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {showFormNotesForExperienced
                        ? "Hide Form Cues"
                        : "Show Form Cues"}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowAllDays((prev) => !prev)}
                  className="px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {showAllDays ? "Single Day View" : "View Full Week"}
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {visibleDays.map((dayObj) => (
                <article
                  key={dayObj.day}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        {dayObj.day} — {dayObj.focus}
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {dayObj.isRestDay
                          ? "Scheduled rest & recovery day"
                          : dayObj.warmupNote}
                      </p>
                    </div>
                    <span className="font-mono-num text-xs font-medium text-slate-700">
                      {dayObj.isRestDay ? "Rest Day" : dayObj.duration}
                    </span>
                  </div>

                  {dayObj.isRestDay ? (
                    <div className="p-6 text-sm text-slate-600 leading-relaxed">
                      {dayObj.recoveryNote}
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-200">
                      {dayObj.exercises.map((exercise, exIndex) => (
                        <div key={`${dayObj.day}-${exercise.name}-${exIndex}`} className="px-6 py-4">
                          <div className="flex flex-wrap items-baseline justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-semibold text-slate-900">
                                {exIndex + 1}. {exercise.name}
                              </h3>
                              <div className="text-xs text-slate-500 mt-0.5">
                                Target: {exercise.targetMuscle}
                              </div>
                            </div>

                            <div className="flex items-center gap-4 text-xs text-slate-700 font-mono-num">
                              <span>{exercise.sets} sets</span>
                              <span aria-hidden="true" className="text-slate-300">
                                /
                              </span>
                              <span>{exercise.repsOrDuration}</span>
                              <span aria-hidden="true" className="text-slate-300">
                                /
                              </span>
                              <span className="text-slate-500">
                                Rest {exercise.restTime}
                              </span>
                            </div>
                          </div>

                          {showInstructions && exercise.beginnerInstructions && (
                            <p className="mt-2.5 text-xs text-slate-600 leading-relaxed bg-slate-50 border border-slate-200/80 rounded-lg px-3.5 py-2.5">
                              <span className="font-semibold text-slate-800">
                                {isBeginner ? "How to perform: " : "Form cue: "}
                              </span>
                              {exercise.beginnerInstructions}
                            </p>
                          )}
                        </div>
                      ))}

                      {dayObj.recoveryNote && (
                        <div className="px-6 py-3 bg-slate-50 text-xs text-slate-600">
                          <span className="font-semibold text-slate-700">
                            Cooldown &amp; Recovery:{" "}
                          </span>
                          {dayObj.recoveryNote}
                        </div>
                      )}
                    </div>
                  )}
                </article>
              ))}
            </div>
          </div>
        )}

        {showNutritionSection && routine.nutritionPlan && (
            <section
              aria-label="Nutrition and meal plan"
              className="bg-white border border-slate-200 rounded-xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-slate-700" aria-hidden="true" />
                  <h2 className="text-base font-semibold text-slate-900">
                    Recommended Daily Food &amp; Nutrition
                  </h2>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200">
                <div className="p-5">
                  <div className="text-xs text-slate-500">Daily Calories</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900 font-mono-num">
                    {routine.nutritionPlan.dailyCalorieRange}
                  </div>
                </div>
                <div className="p-5">
                  <div className="text-xs text-slate-500">Protein Target</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900 font-mono-num">
                    {routine.nutritionPlan.proteinTarget}
                  </div>
                </div>
                <div className="p-5">
                  <div className="text-xs text-slate-500">Hydration</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900 font-mono-num">
                    {routine.nutritionPlan.hydrationTarget}
                  </div>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <p className="text-sm text-slate-600 leading-relaxed">
                  {routine.nutritionPlan.dietaryStrategy}
                </p>

                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                  {routine.nutritionPlan.mealSuggestions.map((meal, index) => (
                    <div
                      key={`${meal.mealTime}-${index}`}
                      className="p-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                    >
                      <div className="space-y-1">
                        <div className="text-xs font-medium text-slate-500">
                          {meal.mealTime}
                        </div>
                        <div className="text-sm font-semibold text-slate-900">
                          {meal.title}
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {meal.description}
                        </p>
                      </div>
                      <div className="text-xs font-mono-num text-emerald-700 font-medium shrink-0">
                        {meal.proteinHighlight}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}
      </div>
    </div>
  );
}
