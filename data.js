// SOT Pathfinders - family-portal MOCK DATA (frontend-only prototype; no backend).
// Only PRD-approved, family-visible fields live here: first name, campus, home state,
// languages, interests, achievements, rating, session counts. Never phone/email/surname.

export const campuses = [
  { value: "ssahe", label: "Bengaluru (SSAHE)" },
  { value: "adypu", label: "Pune (ADYPU)" },
];

export const homeStates = [
  "Bihar", "Karnataka", "Kerala", "Maharashtra", "Odisha",
  "Punjab", "Tamil Nadu", "Telangana", "Uttar Pradesh", "West Bengal",
];

export const languages = [
  "Bengali", "Bhojpuri", "English", "Hindi", "Kannada", "Malayalam",
  "Marathi", "Odia", "Punjabi", "Tamil", "Telugu", "Urdu",
];

export const interests = ["Full Stack and Cloud", "GenAI and ML", "Quantum Computing"];

// avatarHue drives the initial-avatar colour so the grid stays lively on red/white.
export const seniors = [
  {
    id: "aarav", firstName: "Aarav", campus: "ssahe", year: "1st year",
    homeState: "Bihar", languages: ["Hindi", "English", "Bhojpuri"], interest: "GenAI and ML",
    achievements: ["Won the campus GenAI hackathon", "Built a hostel mess-feedback app"],
    bio: "Came from Patna knowing only basic Python. Ask me about the first-semester jump and hostel life.",
    rating: 4.8, sessions: 14, openSlots: 19, avatarHue: 4,
  },
  {
    id: "sneha", firstName: "Sneha", campus: "ssahe", year: "1st year",
    homeState: "Kerala", languages: ["Malayalam", "English"], interest: "Full Stack and Cloud",
    achievements: ["20+ open-source pull requests", "Led a Hacktoberfest session"],
    bio: "First-gen coder who fell for open source. Happy to talk faculty, clubs and staying consistent.",
    rating: 4.9, sessions: 19, openSlots: 22, avatarHue: 24,
  },
  {
    id: "rohan", firstName: "Rohan", campus: "adypu", year: "1st year",
    homeState: "Maharashtra", languages: ["Marathi", "Hindi", "English"], interest: "Full Stack and Cloud",
    achievements: ["Runner-up, inter-college hackathon", "Interned at a Pune startup"],
    bio: "Local to Pune. Ask me what a normal day, the commute and the food court are actually like.",
    rating: 4.7, sessions: 16, openSlots: 25, avatarHue: 268,
  },
  {
    id: "ananya", firstName: "Ananya", campus: "ssahe", year: "1st year",
    homeState: "Karnataka", languages: ["Kannada", "English"], interest: "GenAI and ML",
    achievements: ["Girls in Tech scholar", "Built a Kannada speech-to-text demo"],
    bio: "Big on women-in-tech. Ask me about safety, the girls' hostel and finding your people.",
    rating: 4.9, sessions: 11, openSlots: 22, avatarHue: 150,
  },
  {
    id: "karthik", firstName: "Karthik", campus: "adypu", year: "1st year",
    homeState: "Tamil Nadu", languages: ["Tamil", "English"], interest: "Quantum Computing",
    achievements: ["Quantum computing club founder"],
    bio: "Founded the quantum club in my first month. Ask me how to start something of your own here.",
    rating: 4.6, sessions: 8, openSlots: 25, avatarHue: 330,
  },
  {
    id: "priya", firstName: "Priya", campus: "adypu", year: "1st year",
    homeState: "West Bengal", languages: ["Bengali", "Hindi", "English"], interest: "GenAI and ML",
    achievements: ["Led orientation for 200 students", "Published a Kaggle notebook with 1k views"],
    bio: "Moved from Kolkata and found my feet fast. Ask me anything about settling in.",
    rating: 4.8, sessions: 17, openSlots: 24, avatarHue: 210,
  },
  {
    id: "meera", firstName: "Meera", campus: "ssahe", year: "1st year",
    homeState: "Telangana", languages: ["Telugu", "Hindi", "English"], interest: "Full Stack and Cloud",
    achievements: ["Built the class timetable bot"],
    bio: "I automate anything I can. Ask me how to balance classes, projects and actual sleep.",
    rating: 4.5, sessions: 6, openSlots: 23, avatarHue: 48,
  },
  {
    id: "arjun", firstName: "Arjun", campus: "adypu", year: "1st year",
    homeState: "Punjab", languages: ["Punjabi", "Hindi", "English"], interest: "Full Stack and Cloud",
    achievements: ["Startup track: building an ed-tech MVP"],
    bio: "On the startup track. Ask me about the builder culture and pitching your ideas.",
    rating: 4.7, sessions: 12, openSlots: 25, avatarHue: 288,
  },
];

export const campusLabel = (value) =>
  campuses.find((c) => c.value === value)?.label ?? value;

// Family (parent + incoming student) is signed in via mock OTP; sample identity for the prototype.
export const sampleFamily = { name: "Riya Sharma", role: "family" };

export const initialSessions = [
  {
    id: "s1", seniorId: "aarav", when: "Fri 1, 6:00 pm",
    topic: "Is the hostel safe and what is the food like?", status: "confirmed",
  },
  {
    id: "s2", seniorId: "rohan", when: "Sun 27, 6:00 pm",
    topic: "What does a normal day look like?", status: "done",
  },
];

export const greetingFor = (firstName) =>
  `Hi! I'm ${firstName}. Ask me anything about life at SOT - hostel, food, faculty or coding culture.`;

// --- Simulated AI Guardian (client-side demo only; the real one is server-side) --------
// Blocks contact details and off-platform moves so the chat demo behaves like the PRD.
const GUARDIAN_PATTERNS = [
  { re: /\b\d[\d\s().-]{6,}\d\b/, reason: "phone number" },
  { re: /\b[\w.+-]+\s*(@|\bat the rate\b)\s*[\w.-]+\.\w{2,}/i, reason: "email address" },
  { re: /\b(whats\s?app|insta(gram)?|telegram|snap(chat)?|linkedin)\b/i, reason: "social handle" },
  { re: /\b(my|your|ur)\s+(number|no\.?|digits|contact)\b/i, reason: "contact request" },
  { re: /\bapna\s+number\b|\bnumber\s+do\b/i, reason: "contact request" },
  { re: /\b(call|meet|dm)\s+me\b/i, reason: "off-platform move" },
];

export function screenMessage(text) {
  const value = String(text ?? "");
  for (const { re, reason } of GUARDIAN_PATTERNS) {
    if (re.test(value)) return { blocked: true, reason };
  }
  return { blocked: false, reason: null };
}
