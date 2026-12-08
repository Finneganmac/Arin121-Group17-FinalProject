import { useRef, useState } from "react";
import { CoachChat } from "./components/CoachChat.tsx";
import { ProfileSidebar } from "./components/ProfileSidebar.tsx";
import { RoutineWorkspace } from "./components/RoutineWorkspace.tsx";
import type {
  ChatApiResponse,
  ChatMessage,
  UserProfile,
  WeeklyRoutine,
} from "./types.ts";

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

const INITIAL_PROFILE: UserProfile = {
  isNewToGym: null,
  sex: null,
  currentWeight: null,
  weightGoalType: null,
  desiredWeight: null,
  targetBodyParts: [],
  timeAvailability: null,
  injuriesOrPain: [],
};

function createInitialGreeting(): ChatMessage {
  return {
    id: "assistant-welcome",
    role: "assistant",
    content:
      "Welcome to FormGrid! I'm your workout planner assistant for building a personalized weekly gym routine.\n\nTo start, are you new to working out at a gym?",
    timestamp: formatTime(),
  };
}

type WorkspaceTab = "coach" | "schedule" | "nutrition";

export default function App() {
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createInitialGreeting(),
  ]);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [missingFields, setMissingFields] = useState<string[]>([]);
  const [routine, setRoutine] = useState<WeeklyRoutine | null>(null);
  const [hasNewPlanNotification, setHasNewPlanNotification] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>("coach");

  const activeTabRef = useRef(activeTab);
  activeTabRef.current = activeTab;

  const handleSelectTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    if (tab === "schedule") {
      setHasNewPlanNotification(false);
    }
  };

  const sendConversation = async (nextMessages: ChatMessage[]) => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages,
          profile,
          currentRoutine: routine,
        }),
      });

      const rawBody = await response.text();
      let payload: (ChatApiResponse & { error?: string }) | null = null;
      try {
        payload = rawBody
          ? (JSON.parse(rawBody) as ChatApiResponse & { error?: string })
          : null;
      } catch {
        payload = null;
      }

      if (!response.ok || !payload) {
        throw new Error(
          payload?.error ||
            "Unable to get a response from the workout assistant."
        );
      }

      const assistantReply: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: "assistant",
        content: payload.reply,
        isOffTopic: payload.isOffTopic,
        timestamp: formatTime(),
      };

      setMessages([...nextMessages, assistantReply]);

      if (payload.extractedProfile) {
        setProfile(payload.extractedProfile);
      }
      setMissingFields(payload.missingOrUnclearFields ?? []);

      if (payload.routineReady && payload.weeklyRoutine) {
        setRoutine(payload.weeklyRoutine);
        if (activeTabRef.current !== "schedule") {
          setHasNewPlanNotification(true);
        }
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Network error while contacting the workout planner.";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = (text: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: formatTime(),
    };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    void sendConversation(updatedMessages);
  };

  const handleRetryLast = () => {
    if (isLoading || messages.length === 0) return;
    void sendConversation(messages);
  };

  const handleResetSession = () => {
    setMessages([createInitialGreeting()]);
    setProfile(INITIAL_PROFILE);
    setMissingFields([]);
    setRoutine(null);
    setHasNewPlanNotification(false);
    setErrorMessage(null);
    setActiveTab("coach");
  };

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="h-14 px-6 bg-white border-b border-slate-200 flex items-center justify-between gap-8 shrink-0 print:hidden">
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleSelectTab("coach");
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          FormGrid
        </a>

        <nav
          aria-label="Workspace views"
          className="hidden md:flex items-center gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => handleSelectTab("coach")}
            className={`py-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "coach"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Workout Coach
          </button>
          <button
            type="button"
            onClick={() => handleSelectTab("schedule")}
            className={`py-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 ${
              activeTab === "schedule"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            <span>Weekly Schedule</span>
            {hasNewPlanNotification && (
              <span
                className="w-2 h-2 rounded-full bg-red-600 inline-block shrink-0"
                title="New weekly plan available"
                aria-label="New weekly plan available"
              />
            )}
          </button>
          <button
            type="button"
            onClick={() => handleSelectTab("nutrition")}
            className={`py-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              activeTab === "nutrition"
                ? "border-slate-900 text-slate-900"
                : "border-transparent text-slate-500 hover:text-slate-900"
            }`}
          >
            Nutrition Guide
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={handleResetSession}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            New Plan
          </button>
        </div>
      </header>

      <div className="md:hidden px-4 py-2 bg-white border-b border-slate-200 flex items-center gap-2 print:hidden">
        <button
          type="button"
          onClick={() => handleSelectTab("coach")}
          className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "coach"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          Workout Coach
        </button>
        <button
          type="button"
          onClick={() => handleSelectTab("schedule")}
          className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap inline-flex items-center justify-center gap-1.5 ${
            activeTab === "schedule"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          <span>Weekly Schedule</span>
          {hasNewPlanNotification && (
            <span
              className="w-2 h-2 rounded-full bg-red-600 inline-block shrink-0"
              title="New weekly plan available"
              aria-label="New weekly plan available"
            />
          )}
        </button>
        <button
          type="button"
          onClick={() => handleSelectTab("nutrition")}
          className={`flex-1 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === "nutrition"
              ? "bg-slate-900 text-white border-slate-900"
              : "bg-white text-slate-700 border-slate-200"
          }`}
        >
          Nutrition Guide
        </button>
      </div>

      <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {activeTab === "coach" && (
          <>
            <ProfileSidebar
              profile={profile}
              missingFields={missingFields}
              routine={routine}
              onOpenSchedule={() => handleSelectTab("schedule")}
            />
            <CoachChat
              messages={messages}
              isLoading={isLoading}
              errorMessage={errorMessage}
              onSendMessage={handleSendMessage}
              onRetryLast={handleRetryLast}
            />
          </>
        )}

        {activeTab === "schedule" && (
          <RoutineWorkspace
            routine={routine}
            profile={profile}
            mode="schedule"
            onGoToCoach={() => handleSelectTab("coach")}
          />
        )}

        {activeTab === "nutrition" && (
          <RoutineWorkspace
            routine={routine}
            profile={profile}
            mode="nutrition"
            onGoToCoach={() => handleSelectTab("coach")}
          />
        )}
      </main>
    </div>
  );
}
