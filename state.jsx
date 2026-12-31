// SOT Pathfinders - local client state for the family portal (frontend-only prototype).
// Isolated from the LMS Redux store: a plain context + reducer scoped to this feature.
import { createContext, useContext, useMemo, useReducer } from "react";
import { seniors as allSeniors, initialSessions } from "./data.js";

const PathfindersContext = createContext(null);

const emptyFilters = { search: "", campus: "", homeState: "", language: "", interest: "" };

const initialState = {
  filters: emptyFilters,
  drawerOpen: false,
  activeSeniorId: null, // senior detail / booking modal
  chatSeniorId: null, // whose chat is open in the side panel
  sessions: initialSessions,
  chats: {}, // seniorId -> [{ id, from: 'family'|'senior'|'system', text }]
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_FILTER":
      return { ...state, filters: { ...state.filters, [action.key]: action.value } };
    case "RESET_FILTERS":
      return { ...state, filters: emptyFilters };
    case "OPEN_DRAWER":
      return { ...state, drawerOpen: true };
    case "CLOSE_DRAWER":
      return { ...state, drawerOpen: false };
    case "OPEN_SENIOR":
      return { ...state, activeSeniorId: action.seniorId };
    case "CLOSE_SENIOR":
      return { ...state, activeSeniorId: null };
    case "SET_CHAT":
      return { ...state, chatSeniorId: action.seniorId };
    case "BOOK_SLOT": {
      const session = {
        id: `s${Date.now()}`,
        seniorId: action.seniorId,
        at: action.at,
        topic: action.topic || "Open chat",
        status: "confirmed",
      };
      // Keep the senior active so the modal can show its confirmation; the
      // modal's "Done" button dispatches CLOSE_SENIOR when the family is finished.
      return { ...state, sessions: [session, ...state.sessions] };
    }
    case "ADD_MESSAGE": {
      const thread = state.chats[action.seniorId] ?? [];
      return {
        ...state,
        chats: { ...state.chats, [action.seniorId]: [...thread, action.message] },
      };
    }
    default:
      return state;
  }
}

export function matchesFilters(senior, f) {
  if (f.campus && senior.campus !== f.campus) return false;
  if (f.homeState && senior.homeState !== f.homeState) return false;
  if (f.language && !senior.languages.includes(f.language)) return false;
  if (f.interest && senior.interest !== f.interest) return false;
  if (f.search) {
    const q = f.search.toLowerCase();
    const hay = [senior.firstName, ...senior.achievements, senior.homeState]
      .join(" ")
      .toLowerCase();
    if (!hay.includes(q)) return false;
  }
  return true;
}

export function PathfindersProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const value = useMemo(() => {
    const filteredSeniors = allSeniors.filter((s) => matchesFilters(s, state.filters));
    return {
      ...state,
      seniors: allSeniors,
      filteredSeniors,
      activeSenior: allSeniors.find((s) => s.id === state.activeSeniorId) ?? null,
      setFilter: (key, value) => dispatch({ type: "SET_FILTER", key, value }),
      resetFilters: () => dispatch({ type: "RESET_FILTERS" }),
      openDrawer: () => dispatch({ type: "OPEN_DRAWER" }),
      closeDrawer: () => dispatch({ type: "CLOSE_DRAWER" }),
      openSenior: (seniorId) => dispatch({ type: "OPEN_SENIOR", seniorId }),
      closeSenior: () => dispatch({ type: "CLOSE_SENIOR" }),
      openChat: (seniorId) => dispatch({ type: "SET_CHAT", seniorId }),
      closeChat: () => dispatch({ type: "SET_CHAT", seniorId: null }),
      bookSlot: (payload) => dispatch({ type: "BOOK_SLOT", ...payload }),
      addMessage: (seniorId, message) => dispatch({ type: "ADD_MESSAGE", seniorId, message }),
    };
  }, [state]);

  return <PathfindersContext.Provider value={value}>{children}</PathfindersContext.Provider>;
}

export function usePathfinders() {
  const ctx = useContext(PathfindersContext);
  if (!ctx) throw new Error("usePathfinders must be used within a PathfindersProvider");
  return ctx;
}
