
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  seedActivity,
  seedApplications,
  seedEvents,
  seedHistory,
  seedOpportunities,
  seedProfile,
  seedWeekly,
  type Activity,
  type Application,
  type AppStatus,
  type HistoryItem,
  type Opportunity,
  type Profile,
  type VEvent,
} from "./data";

export interface User {
  name: string;
  email: string;
  mode: "guest" | "account";
}

interface Account {
  name: string;
  email: string;
  password: string;
}

export interface AppState {
  user: User | null;
  accounts: Account[];
  opportunities: Opportunity[];
  events: VEvent[];
  applications: Application[];
  profile: Profile;
  history: HistoryItem[];
  weekly: { day: string; hours: number }[];
  activity: Activity[];
  saved: string[];
  registeredEvents: string[];
}

const KEY = "vc-state-v1";
const API_URL = "https://volunteer-connect-api-ek72.onrender.com/api";

export const initialState = (): AppState => ({
  user: {
    name: seedProfile.name,
    email: seedProfile.email,
    mode: "guest",
  },
  accounts: [],
  opportunities: seedOpportunities,
  events: seedEvents,
  applications: seedApplications,
  profile: seedProfile,
  history: seedHistory,
  weekly: seedWeekly,
  activity: seedActivity,
  saved: ["o5"],
  registeredEvents: ["e1"],
});

const uid = () => Math.random().toString(36).slice(2, 10);
const today = () => new Date().toISOString().slice(0, 10);

type StateUpdater = (state: AppState) => AppState;
type SetStoreState = (updater: StateUpdater) => void;

function makeActions(
  set: SetStoreState,
  get: () => AppState
) {
  const log = (
    state: AppState,
    text: string,
    kind: Activity["kind"]
  ): Activity[] => [
    { id: uid(), text, at: today(), kind },
    ...state.activity,
  ].slice(0, 20);

  return {
    toggleSave(id: string) {
      set((state) => {
        const alreadySaved = state.saved.includes(id);
        const opportunity = state.opportunities.find(
          (item) => item.id === id
        );

        return {
          ...state,
          saved: alreadySaved
            ? state.saved.filter((item) => item !== id)
            : [...state.saved, id],
          activity: alreadySaved
            ? state.activity
            : log(
                state,
                `Saved ${opportunity?.title ?? "opportunity"}`,
                "save"
              ),
        };
      });

      return get().saved.includes(id);
    },

    async apply(
      oppId: string,
      message: string
    ): Promise<{ ok: boolean; error?: string }> {
      const state = get();

      const opportunity = state.opportunities.find(
        (item) => item.id === oppId
      );

      if (!opportunity) {
        return { ok: false, error: "Opportunity not found" };
      }

      const existing = state.applications.find(
        (application) =>
          application.mine &&
          application.oppId === oppId &&
          application.status !== "withdrawn"
      );

      if (existing) {
        return { ok: false, error: "You've already applied" };
      }

      if (opportunity.filled >= opportunity.capacity) {
        return { ok: false, error: "This opportunity is full" };
      }

      const application: Application = {
        id: uid(),
        oppId,
        applicant: state.profile.name,
        email: state.profile.email,
        mine: true,
        status: "pending",
        appliedAt: today(),
        message,
      };

      try {
        const response = await fetch(`${API_URL}/applications`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(application),
        });

        if (!response.ok) {
          const errorData = await response
            .json()
            .catch(() => ({}));

          return {
            ok: false,
            error: errorData.message ?? "Failed to save application",
          };
        }

        const savedApplication: Application = await response.json();

        set((current) => ({
          ...current,
          applications: [
            { ...savedApplication, mine: true },
            ...current.applications.filter(
              (item) => !(item.mine && item.oppId === oppId)
            ),
          ],
          opportunities: current.opportunities.map((item) =>
            item.id === oppId
              ? { ...item, filled: item.filled + 1 }
              : item
          ),
          activity: log(
            current,
            `Applied to ${opportunity.title}`,
            "apply"
          ),
        }));

        return { ok: true };
      } catch (error) {
        console.error("Save application error:", error);
        return {
          ok: false,
          error: "Cannot connect to the backend",
        };
      }
    },

    async withdraw(
      appId: string
    ): Promise<{ ok: boolean; error?: string }> {
      const application = get().applications.find(
        (item) => item.id === appId
      );

      if (!application) {
        return { ok: false, error: "Application not found" };
      }

      if (application.status === "withdrawn") {
        return { ok: false, error: "Application is already withdrawn" };
      }

      try {
        const response = await fetch(
          `${API_URL}/applications/${appId}/withdraw`,
          { method: "PATCH" }
        );

        if (!response.ok) {
          const errorData = await response
            .json()
            .catch(() => ({}));

          return {
            ok: false,
            error: errorData.message ?? "Failed to withdraw application",
          };
        }

        const updatedApplication = await response.json();

        set((state) => ({
          ...state,
          applications: state.applications.map((item) =>
            item.id === appId
              ? {
                  ...item,
                  ...updatedApplication,
                  mine: item.mine,
                  status: "withdrawn",
                }
              : item
          ),
          opportunities: state.opportunities.map((item) =>
            item.id === application.oppId
              ? {
                  ...item,
                  filled: Math.max(0, item.filled - 1),
                }
              : item
          ),
        }));

        return { ok: true };
      } catch (error) {
        console.error("Withdraw application error:", error);
        return {
          ok: false,
          error: "Cannot connect to the backend",
        };
      }
    },

    setStatus(appId: string, status: AppStatus) {
      set((state) => ({
        ...state,
        applications: state.applications.map((item) =>
          item.id === appId ? { ...item, status } : item
        ),
      }));
    },

    toggleEvent(id: string): boolean | null {
      const state = get();
      const event = state.events.find((item) => item.id === id);

      if (!event) return null;

      const alreadyRegistered = state.registeredEvents.includes(id);

      if (!alreadyRegistered && event.registered >= event.capacity) {
        return null;
      }

      set((current) => ({
        ...current,
        registeredEvents: alreadyRegistered
          ? current.registeredEvents.filter((item) => item !== id)
          : [...current.registeredEvents, id],
        events: current.events.map((item) =>
          item.id === id
            ? {
                ...item,
                registered:
                  item.registered + (alreadyRegistered ? -1 : 1),
              }
            : item
        ),
        activity: alreadyRegistered
          ? current.activity
          : log(current, `Registered for ${event.title}`, "event"),
      }));

      return !alreadyRegistered;
    },

    logHours(
      title: string,
      org: string,
      hours: number,
      date: string
    ) {
      set((state) => {
        const dayOfWeek =
          (new Date(`${date}T12:00:00`).getDay() + 6) % 7;

        const difference =
          (Date.now() -
            new Date(`${date}T12:00:00`).getTime()) /
          864e5;

        return {
          ...state,
          history: [
            { id: uid(), title, org, date, hours },
            ...state.history,
          ],
          weekly:
            difference < 7 && difference > -1
              ? state.weekly.map((item, index) =>
                  index === dayOfWeek
                    ? { ...item, hours: item.hours + hours }
                    : item
                )
              : state.weekly,
          activity: log(
            state,
            `Logged ${hours} hours at ${title}`,
            "hours"
          ),
        };
      });
    },

    updateProfile(profile: Profile) {
      set((state) => ({
        ...state,
        profile,
        user: state.user
          ? {
              ...state.user,
              name: profile.name,
              email: profile.email,
            }
          : state.user,
        activity: log(state, "Updated profile", "profile"),
      }));
    },

    upsertOpportunity(opportunity: Opportunity) {
      set((state) => ({
        ...state,
        opportunities: state.opportunities.some(
          (item) => item.id === opportunity.id
        )
          ? state.opportunities.map((item) =>
              item.id === opportunity.id ? opportunity : item
            )
          : [opportunity, ...state.opportunities],
      }));
    },

    deleteOpportunity(id: string) {
      set((state) => ({
        ...state,
        opportunities: state.opportunities.filter(
          (item) => item.id !== id
        ),
        applications: state.applications.filter(
          (application) => application.oppId !== id
        ),
        saved: state.saved.filter((item) => item !== id),
      }));
    },

    upsertEvent(event: VEvent) {
      set((state) => ({
        ...state,
        events: state.events.some((item) => item.id === event.id)
          ? state.events.map((item) =>
              item.id === event.id ? event : item
            )
          : [event, ...state.events],
      }));
    },

    deleteEvent(id: string) {
      set((state) => ({
        ...state,
        events: state.events.filter((item) => item.id !== id),
        registeredEvents: state.registeredEvents.filter(
          (item) => item !== id
        ),
      }));
    },

    setAuthenticatedUser(name: string, email: string) {
      set((state) => ({
        ...state,
        user: { name, email, mode: "account" },
        profile: { ...state.profile, name, email },
      }));
    },

    // Legacy local account actions retained for compatibility.
    signUp(
      name: string,
      email: string,
      password: string
    ): string | null {
      if (
        get().accounts.some(
          (account) =>
            account.email.toLowerCase() === email.toLowerCase()
        )
      ) {
        return "An account with this email already exists";
      }

      set((state) => ({
        ...state,
        accounts: [...state.accounts, { name, email, password }],
        user: { name, email, mode: "account" },
        profile: { ...state.profile, name, email },
      }));

      return null;
    },

    signIn(email: string, password: string): string | null {
      const account = get().accounts.find(
        (item) => item.email.toLowerCase() === email.toLowerCase()
      );

      if (!account || account.password !== password) {
        return "Email or password is incorrect";
      }

      set((state) => ({
        ...state,
        user: {
          name: account.name,
          email: account.email,
          mode: "account",
        },
        profile: {
          ...state.profile,
          name: account.name,
          email: account.email,
        },
      }));

      return null;
    },

    guest() {
      set((state) => ({
        ...state,
        user: {
          name: state.profile.name,
          email: state.profile.email,
          mode: "guest",
        },
      }));
    },

    signOut() {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem("vc-token");
      }

      set((state) => ({ ...state, user: null }));
    },

    resetDemo() {
      set(() => initialState());
    },
  };
}

export type Actions = ReturnType<typeof makeActions>;

interface Ctx {
  state: AppState;
  actions: Actions;
  ready: boolean;
}

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState<AppState>(initialState);
  const [ready, setReady] = useState(false);

  const ref = useRef(state);
  ref.current = state;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);

      if (raw) {
        const parsed = {
          ...initialState(),
          ...JSON.parse(raw),
        } as AppState;

        ref.current = parsed;
        setState(parsed);
      }
    } catch {
      // Ignore corrupt local storage.
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(KEY, JSON.stringify(state));
    }
  }, [state, ready]);

  // Load opportunities from the backend.
  useEffect(() => {
    if (!ready) return;

    const loadOpportunities = async () => {
      try {
        const response = await fetch(`${API_URL}/opportunities`);

        if (!response.ok) {
          throw new Error("Failed to fetch opportunities");
        }

        const opportunities: Opportunity[] = await response.json();

        setState((current) => ({
          ...current,
          opportunities,
        }));
      } catch (error) {
        console.error("MongoDB opportunities fetch error:", error);
      }
    };

    void loadOpportunities();
  }, [ready]);

  // Load applications from the backend.
  useEffect(() => {
    if (!ready) return;

    const loadApplications = async () => {
      try {
        const response = await fetch(`${API_URL}/applications`);

        if (!response.ok) {
          throw new Error("Failed to fetch applications");
        }

        const applications: Application[] = await response.json();

        setState((current) => ({
          ...current,
          applications: applications.map((application) => ({
            ...application,
            mine:
              application.email.toLowerCase() ===
              current.profile.email.toLowerCase(),
          })),
        }));
      } catch (error) {
        console.error("MongoDB applications fetch error:", error);
      }
    };

    void loadApplications();
  }, [ready]);

  const actions = useMemo(
    () =>
      makeActions(
        (updater) => {
          ref.current = updater(ref.current);
          setState(ref.current);
        },
        () => ref.current
      ),
    []
  );

  return (
    <StoreCtx.Provider value={{ state, actions, ready }}>
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreCtx);

  if (!context) {
    throw new Error("useStore must be used inside StoreProvider");
  }

  return context;
}

export function computeStats(state: AppState) {
  const hours = state.history.reduce(
    (total, item) => total + item.hours,
    0
  );

  const mine = state.applications.filter(
    (application) =>
      application.mine &&
      application.status !== "withdrawn" &&
      application.status !== "rejected"
  );

  const upcoming = state.registeredEvents.length;
  const score = Math.round(hours * 10 + mine.length * 25 + upcoming * 15);

  return {
    hours,
    joined: mine.length,
    upcoming,
    score,
  };
}
