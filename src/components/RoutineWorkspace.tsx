import { useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Dumbbell,
  Printer,
  Utensils,
} from "lucide-react";
import type { UserProfile, WeeklyRoutine, WorkoutDay } from "../types.ts";

interface RoutineWorkspaceProps {
  routine: WeeklyRoutine | null;
  profile: UserProfile;
  mode: "schedule" | "nutrition";
  onGoToCoach: () => void;
}

const HERO_IMAGE_URL = "/src/assets/images/gym_training_studio_1796583835880.jpg";

function formatSetsReps(sets: string, repsOrDuration: string): string {
  const cleanSets = sets.trim();
  const cleanReps = repsOrDuration.trim();
  if (!cleanSets) return cleanReps;
  if (cleanReps.toLowerCase().includes("x")) return cleanReps;
  return `${cleanSets} x ${cleanReps}`;
}

function buildWeeklyMarkdownTable(days: WorkoutDay[]): string {
  const header =
    "| Day | Focus/Exercises | Details (Sets x Reps) |\n| --- | --- | --- |";
  const rows = days.map((dayObj) => {
    if (dayObj.isRestDay || dayObj.exercises.length === 0) {
      return `| ${dayObj.day} | Rest | — |`;
    }
    const exerciseSummary = dayObj.exercises.map((e) => e.name).join(", ");
    const setsRepsSummary = dayObj.exercises
      .map((e) => `${e.name}: ${formatSetsReps(e.sets, e.repsOrDuration)}`)
      .join("; ");
    return `| **${dayObj.day}** | **${dayObj.focus}: ${exerciseSummary}** | **${setsRepsSummary}** |`;
  });
  return `${header}\n${rows.join("\n")}`;
}

export function RoutineWorkspace({
  routine,
  profile,
  mode,
  onGoToCoach,
}: RoutineWorkspaceProps) {
  const [imageError, setImageError] = useState(false);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [showAllDays, setShowAllDays] = useState(false);
  const [showFormNotesForExperienced, setShowFormNotesForExperienced] =
    useState(true);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);

  if (!routine) {
    return (
      <div className="flex-1 overflow-y-auto bg-slate-50 p-6 lg:p-10">
        <div className="max-w-3xl mx-auto">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {mode === "schedule" && (
              <div className="aspect-[16/7] w-full bg-slate-900 relative overflow-hidden">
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
              </div>
            )}

            <div className="p-6 lg:p-8 space-y-4">
              <h1 className="text-xl lg:text-2xl font-semibold text-slate-900 tracking-tight text-balance">
                {mode === "schedule"
                  ? "No weekly workout schedule yet"
                  : "No nutrition guide yet"}
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {mode === "schedule"
                  ? "Complete your assessment with the Workout Coach to generate your 7-day gym split, rest days, and exercise instructions."
                  : "Complete your assessment with the Workout Coach to receive daily calorie targets, protein guidance, and meal recommendations."}
              </p>
              <div>
                <button
                  type="button"
                  onClick={onGoToCoach}
                  className="px-4 py-2.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Go to Workout Coach
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (mode === "nutrition") {
    const nutrition = routine.nutritionPlan;
    return (
      <div className="flex-1 overflow-y-auto bg-slate-50 p-6 lg:p-8 print:p-0 print:bg-white">
        <div className="max-w-4xl mx-auto">
          <section
            aria-label="Nutrition and diet plan"
            className="bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-slate-700" aria-hidden="true" />
                <h1 className="text-lg font-semibold text-slate-900">
                  Nutrition &amp; Diet Guide
                </h1>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap print:hidden"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print Diet Guide</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 border-b border-slate-200">
              <div className="p-5">
                <div className="text-xs text-slate-500">Daily Calories</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 font-mono-num">
                  {nutrition.dailyCalorieRange}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-slate-500">Protein Target</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 font-mono-num">
                  {nutrition.proteinTarget}
                </div>
              </div>
              <div className="p-5">
                <div className="text-xs text-slate-500">Hydration</div>
                <div className="mt-1 text-lg font-semibold text-slate-900 font-mono-num">
                  {nutrition.hydrationTarget}
                </div>
              </div>
            </div>

            <div className="p-6 space-y-5">
              <p className="text-sm text-slate-600 leading-relaxed">
                {nutrition.dietaryStrategy}
              </p>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {nutrition.mealSuggestions.map((meal, index) => (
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

  const handleCopyMarkdown = async () => {
    try {
      const md = buildWeeklyMarkdownTable(days);
      await navigator.clipboard.writeText(md);
      setCopiedMarkdown(true);
      setTimeout(() => setCopiedMarkdown(false), 2000);
    } catch {
      setCopiedMarkdown(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 p-6 lg:p-8 print:p-0 print:bg-white">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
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

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0 print:hidden"
            >
              <Printer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Print Schedule</span>
            </button>
          </div>

          <p className="mt-3 text-sm text-slate-600 leading-relaxed">
            {routine.weeklyScheduleSummary}
          </p>

          {routine.safetyNotes && routine.safetyNotes.length > 0 && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Safety Guidance</span>
              </div>
              <ul className="space-y-1 text-xs text-amber-900 leading-relaxed">
                {routine.safetyNotes.map((note, idx) => (
                  <li key={idx}>· {note}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <section
          aria-label="7-day weekly overview table"
          className="bg-white border border-slate-200 rounded-xl overflow-hidden"
        >
          <div className="px-6 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
            <h2 className="text-sm font-semibold text-slate-900">
              7-Day Weekly Overview
            </h2>
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap print:hidden"
            >
              {copiedMarkdown ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copied Table</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="px-6 py-3 whitespace-nowrap">Day</th>
                  <th className="px-6 py-3">Focus / Exercises</th>
                  <th className="px-6 py-3 whitespace-nowrap">
                    Details (Sets x Reps)
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {days.map((dayObj) => {
                  const isRest = dayObj.isRestDay || dayObj.exercises.length === 0;
                  return (
                    <tr
                      key={`row-${dayObj.day}`}
                      className={
                        isRest
                          ? "bg-slate-50/50 text-slate-400"
                          : "bg-white text-slate-900"
                      }
                    >
                      <td
                        className={`px-6 py-3.5 align-top whitespace-nowrap ${
                          isRest ? "font-normal text-slate-400" : "font-semibold"
                        }`}
                      >
                        {dayObj.day}
                      </td>
                      <td
                        className={`px-6 py-3.5 align-top ${
                          isRest ? "text-slate-400" : "font-semibold text-slate-900"
                        }`}
                      >
                        {isRest ? (
                          <span>Rest</span>
                        ) : (
                          <div>
                            <div>{dayObj.focus}</div>
                            <div className="mt-1 text-xs font-normal text-slate-600">
                              {dayObj.exercises.map((ex) => ex.name).join(" · ")}
                            </div>
                          </div>
                        )}
                      </td>
                      <td
                        className={`px-6 py-3.5 align-top font-mono-num text-xs ${
                          isRest ? "text-slate-400" : "text-slate-700"
                        }`}
                      >
                        {isRest ? (
                          <span>—</span>
                        ) : (
                          <ul className="space-y-1">
                            {dayObj.exercises.map((ex, i) => (
                              <li key={i} className="whitespace-nowrap">
                                {ex.name}: {formatSetsReps(ex.sets, ex.repsOrDuration)}
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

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
                      <div
                        key={`${dayObj.day}-${exercise.name}-${exIndex}`}
                        className="px-6 py-4"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-3">
                          <div>
                            <h3 className="text-sm font-semibold text-slate-900">
                              {exIndex + 1}. {exercise.name}
                            </h3>
                            <div className="text-xs text-slate-500 mt-0.5">
                              Target: {exercise.targetMuscle}
                            </div>
                          </div>

                          <div className="flex items-center gap-3 text-xs text-slate-700 font-mono-num">
                            <span className="font-semibold text-slate-900">
                              {formatSetsReps(exercise.sets, exercise.repsOrDuration)}
                            </span>
                            <span aria-hidden="true" className="text-slate-300">
                              ·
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
      </div>
    </div>
  );
}
