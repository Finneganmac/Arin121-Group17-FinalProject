import { AlertCircle, Check, CircleDashed, Printer } from "lucide-react";
import type { UserProfile, WeeklyRoutine } from "../types.ts";

interface ProfileSidebarProps {
  profile: UserProfile;
  missingFields: string[];
  routine: WeeklyRoutine | null;
  onPrintPlan: () => void;
}

interface ChecklistRow {
  label: string;
  value: string | null;
  ready: boolean;
}

export function ProfileSidebar({
  profile,
  missingFields,
  routine,
  onPrintPlan,
}: ProfileSidebarProps) {
  const experienceText =
    profile.isNewToGym === null
      ? null
      : profile.isNewToGym
        ? "New to gym (Beginner guide active)"
        : "Experienced gym-goer";

  const sexText =
    profile.sex === null
      ? null
      : profile.sex === "male"
        ? "Male"
        : "Female";

  const weightText = (() => {
    if (!profile.currentWeight) return null;
    if (profile.weightGoalType === "lose") {
      return profile.desiredWeight
        ? `${profile.currentWeight} → Goal: ${profile.desiredWeight}`
        : `${profile.currentWeight} (Target weight needed)`;
    }
    if (profile.weightGoalType === "gain") {
      return profile.desiredWeight
        ? `${profile.currentWeight} → Gain (${profile.desiredWeight})`
        : `${profile.currentWeight} · Lean gain`;
    }
    if (profile.weightGoalType === "maintain") {
      return `${profile.currentWeight} · Maintain`;
    }
    return profile.currentWeight;
  })();

  const weightReady = Boolean(
    profile.currentWeight &&
      profile.weightGoalType &&
      (profile.weightGoalType !== "lose" || profile.desiredWeight)
  );

  const focusText =
    profile.targetBodyParts && profile.targetBodyParts.length > 0
      ? profile.targetBodyParts.join(", ")
      : null;

  const rows: ChecklistRow[] = [
    {
      label: "Gym Experience",
      value: experienceText,
      ready: profile.isNewToGym !== null,
    },
    {
      label: "Sex",
      value: sexText,
      ready: profile.sex !== null,
    },
    {
      label: "Weight & Goal",
      value: weightText,
      ready: weightReady,
    },
    {
      label: "Body Focus",
      value: focusText,
      ready: Boolean(focusText),
    },
    {
      label: "Time Available",
      value: profile.timeAvailability,
      ready: Boolean(profile.timeAvailability),
    },
  ];

  const completedCount = rows.filter((r) => r.ready).length;

  return (
    <aside className="w-full lg:w-[272px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col justify-between">
      <div className="p-5 space-y-6">
        <div className="flex items-baseline justify-between border-b border-slate-200 pb-3">
          <h2 className="text-sm font-semibold text-slate-900 tracking-tight">
            Athlete Assessment
          </h2>
          <span className="font-mono-num text-xs text-slate-500">
            {completedCount}/{rows.length} Complete
          </span>
        </div>

        <dl className="divide-y divide-slate-100">
          {rows.map((row) => (
            <div key={row.label} className="py-3 first:pt-0 last:pb-0">
              <dt className="flex items-center justify-between text-xs font-medium text-slate-500">
                <span>{row.label}</span>
                {row.ready ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Confirmed</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <CircleDashed className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Needed</span>
                  </span>
                )}
              </dt>
              <dd className="mt-1 text-sm text-slate-900 font-medium leading-snug">
                {row.value ? (
                  row.value
                ) : (
                  <span className="text-slate-400 font-normal">
                    Awaiting response in chat
                  </span>
                )}
              </dd>
            </div>
          ))}
        </dl>

        {missingFields.length > 0 && !routine && (
          <div className="pt-3 border-t border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 mb-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Clarification Needed</span>
            </div>
            <ul className="space-y-1 text-xs text-slate-600">
              {missingFields.map((item) => (
                <li key={item} className="leading-relaxed">
                  · {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {routine && (
        <div className="p-5 border-t border-slate-200 bg-slate-50/70 space-y-3">
          <div className="text-xs text-slate-600 leading-relaxed">
            Your weekly plan is ready. Ask the coach to swap exercises, shift rest days, or adjust meals anytime.
          </div>
          <button
            type="button"
            onClick={onPrintPlan}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print Routine</span>
          </button>
        </div>
      )}
    </aside>
  );
}
