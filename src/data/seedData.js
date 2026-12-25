export const WHATSAPP_COMMUNITY_LINK = "https://chat.whatsapp.com/StudcrackOfficialHub";

export const EXAMS_LIST = ["GATE", "WBJEE", "JEE Mains", "NEET", "B.Tech", "Board", "UPSC", "CAT"];
export const COLLEGES_LIST = ["NSEC", "IIT", "NIT", "JU", "CU", "MAKAUT", "MSIT", "TIST"];
export const FEED_CATEGORIES = ["Notes", "Courses", "Playlists", "Following", "Quizzes"];

export const COVER_THEMES = [
  { name: "Indigo Dusk", val: "from-indigo-600 via-blue-600 to-cyan-500" },
  { name: "Sunset Ember", val: "from-rose-500 via-orange-500 to-amber-400" },
  { name: "Emerald Jade", val: "from-emerald-600 via-teal-500 to-cyan-400" },
  { name: "Obsidian Sky", val: "from-slate-900 via-indigo-950 to-slate-800" },
  { name: "Violet Aurora", val: "from-purple-600 via-fuchsia-500 to-indigo-500" },
  { name: "Coastal Teal", val: "from-sky-600 via-cyan-600 to-emerald-500" },
];

export const UPLOAD_COVER_PRESETS = [
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
];

export const WHEEL_PRIZES = [
  { emd: 10, fill: "#eab308", label: "10 EMD", badge: "Jackpot" },
  { emd: 0, fill: "#64748b", label: "0 EMD", badge: "Try Again" },
  { emd: 1, fill: "#10b981", label: "1 EMD", badge: "Bonus" },
  { emd: 2, fill: "#3b82f6", label: "2 EMD", badge: "Nice" },
  { emd: 3, fill: "#8b5cf6", label: "3 EMD", badge: "Boost" },
  { emd: 4, fill: "#f59e0b", label: "4 EMD", badge: "Sweet" },
  { emd: 5, fill: "#ec4899", label: "5 EMD", badge: "Hot" },
  { emd: 6, fill: "#ef4444", label: "6 EMD", badge: "Mega" },
];

export const DEFAULT_PROFILES = [
  { uid: "author_rohan", username: "rohan_cse", displayName: "Rohan Sen", balance: 1250, referrals: 15, avatarSeed: "rohan", college: "IIT", streak: 14 },
  { uid: "author_ananya", username: "ananya_phy", displayName: "Ananya Roy", balance: 940, referrals: 8, avatarSeed: "ananya", college: "JU", streak: 9 },
  { uid: "author_vikram", username: "chem_vikram", displayName: "Vikram Dev", balance: 750, referrals: 6, avatarSeed: "vikram", college: "NIT", streak: 7 },
  { uid: "author_meera", username: "meera_med", displayName: "Meera Nair", balance: 620, referrals: 5, avatarSeed: "meera", college: "CU", streak: 11 },
  { uid: "author_arjun", username: "arjun_math", displayName: "Arjun Das", balance: 480, referrals: 4, avatarSeed: "arjun", college: "NSEC", streak: 5 },
];

export const DEFAULT_NOTES = [
  {
    id: "note_1",
    title: "GATE CSE: Algorithms & Asymptotic Complexities Cheat Sheet",
    exam: "GATE",
    authorName: "Rohan Sen",
    authorId: "author_rohan",
    views: 1240,
    likes: 85,
    pages: 18,
    readTime: "12 min read",
    summary: "Complete visual breakdown of Master Theorem, recurrence trees, Dijkstra vs Bellman-Ford, greedy proofs, and dynamic programming state transitions with time/space tables.",
    highlights: ["Master Theorem quick cases", "Graph traversal complexity matrix", "DP pattern templates & edge cases", "20 solved PYQ shortcuts"],
    timestamp: Date.now() - 3600000 * 2,
    image: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
    type: "NOTE",
  },
  {
    id: "note_2",
    title: "WBJEE Physics: Electromagnetism Mindmap and Key Formulas",
    exam: "WBJEE",
    authorName: "Ananya Roy",
    authorId: "author_ananya",
    views: 890,
    likes: 64,
    pages: 14,
    readTime: "10 min read",
    summary: "High-yield revision sheet covering Gauss's Law, Biot-Savart applications, Faraday's induction, LCR resonance, and Maxwell's equations tailored for rapid WBJEE problem solving.",
    highlights: ["Electric & magnetic dipole shortcuts", "Sign convention memory map", "LCR circuit phase diagram summary", "Common calculation traps"],
    timestamp: Date.now() - 3600000 * 12,
    image: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=800&auto=format&fit=crop&q=80",
    type: "NOTE",
  },
  {
    id: "note_3",
    title: "JEE Mains: Organic Chemistry Reaction Mechanisms Summary",
    exam: "JEE Mains",
    authorName: "Vikram Dev",
    authorId: "author_vikram",
    views: 1540,
    likes: 110,
    pages: 32,
    readTime: "24 min read",
    summary: "Premium handwritten-style mechanism guide spanning SN1/SN2/E1/E2 competition, named reactions, stereochemistry rules, oxidizing/reducing reagent tables, and aromatic substitution maps.",
    highlights: ["Reagent conversion flowchart", "SN vs E elimination matrix", "45 must-know named reactions", "Stereochemistry practice drills"],
    timestamp: Date.now() - 3600000 * 24,
    image: "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
    type: "NOTE",
    isPremium: true,
    priceEmd: 2450,
    priceInr: 49,
  },
  {
    id: "note_4",
    title: "NEET Biology: Human Physiology Rapid Revision Cards",
    exam: "NEET",
    authorName: "Meera Nair",
    authorId: "author_meera",
    views: 2110,
    likes: 148,
    pages: 22,
    readTime: "15 min read",
    summary: "NCERT-aligned high-retention revision pack covering neural control, cardiac cycle, nephron counter-current mechanism, and hormonal feedback loops with labeled checkpoints.",
    highlights: ["NCERT line-by-line highlights", "Hormone disorder comparison table", "ECG wave breakdown", "Quick active-recall prompts"],
    timestamp: Date.now() - 3600000 * 36,
    image: "https://images.unsplash.com/photo-1530026405186-ed1f139313f8?w=800&auto=format&fit=crop&q=80",
    type: "NOTE",
  },
  {
    id: "note_5",
    title: "B.Tech Discrete Math: Graph Theory & Combinatorics Pack",
    exam: "B.Tech",
    authorName: "Arjun Das",
    authorId: "author_arjun",
    views: 740,
    likes: 52,
    pages: 16,
    readTime: "11 min read",
    summary: "Clean semester-exam guide covering Euler & Hamilton paths, planar graphs, graph coloring, generating functions, and inclusion-exclusion principle with worked examples.",
    highlights: ["Kuratowski & Euler formula proofs", "Pigeonhole principle patterns", "Recurrence solving steps", "University exam model answers"],
    timestamp: Date.now() - 3600000 * 48,
    image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&auto=format&fit=crop&q=80",
    type: "NOTE",
  },
  {
    id: "note_6",
    title: "CAT Quant: Number System & Permutation Shortcuts",
    exam: "CAT",
    authorName: "Rohan Sen",
    authorId: "author_rohan",
    views: 980,
    likes: 73,
    pages: 20,
    readTime: "14 min read",
    summary: "Speed-oriented formulas for remainders, Euler totient, last-digit cyclicity, base systems, and distribution problems built for solving questions under 60 seconds.",
    highlights: ["Fermat & Wilson shortcut tricks", "Cyclicity cheat chart", "Stars & bars distribution cases", "Mock-level trap problems"],
    timestamp: Date.now() - 3600000 * 60,
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80",
    type: "NOTE",
  },
];

export const COURSES_DATA = [
  {
    id: "c1",
    title: "Complete Calculus for Engineering Entrance Exams",
    provider: "Academy Hub",
    lessons: 14,
    duration: "6h 40m",
    enrollments: 342,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80",
    level: "Intermediate",
    description: "Master limits, continuity, integration techniques, and differential equations through intuitive visual lectures and exam-level problem sets.",
    modules: [
      "Limits & L'Hôpital's Strategy (3 lessons)",
      "Differentiation & Curve Sketching (4 lessons)",
      "Definite Integration Shortcuts (4 lessons)",
      "Differential Equations Marathon (3 lessons)",
    ],
  },
  {
    id: "c2",
    title: "GATE CSE: Database Management Systems (DBMS) Course",
    provider: "EduCrack",
    lessons: 18,
    duration: "9h 15m",
    enrollments: 521,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=80",
    level: "Advanced",
    isPremium: true,
    priceEmd: 9950,
    priceInr: 199,
    description: "End-to-end GATE DBMS mastery covering ER modeling, normalization up to BCNF, SQL & relational algebra, transactions, serializability, and B+ tree indexing.",
    modules: [
      "ER Diagrams & Relational Schema (4 lessons)",
      "Functional Dependencies & BCNF (5 lessons)",
      "SQL, Relational Algebra & TRC (4 lessons)",
      "Concurrency Control & Indexing (5 lessons)",
    ],
  },
  {
    id: "c3",
    title: "Operating Systems Foundations & PYQ Sprint",
    provider: "Studcrack Labs",
    lessons: 12,
    duration: "5h 20m",
    enrollments: 418,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
    level: "Beginner",
    description: "Crystal-clear walkthrough of CPU scheduling, process synchronization, deadlocks, paging, and disk scheduling with numerical drills.",
    modules: [
      "Processes, Threads & Scheduling (3 lessons)",
      "Semaphores & Deadlocks (3 lessons)",
      "Virtual Memory & Paging (4 lessons)",
      "File Systems & Rapid PYQs (2 lessons)",
    ],
  },
];

export const PLAYLISTS_DATA = [
  {
    id: "p1",
    title: "JEE Physics: Ultimate Electromagnetism Series",
    creator: "Ananya Roy",
    count: 12,
    duration: "4h 10m",
    views: "3.4k",
    exam: "JEE Mains",
    image: "https://images.unsplash.com/photo-1532187643603-ba119ca4109e?w=800&auto=format&fit=crop&q=80",
    tracks: [
      { title: "01. Electrostatics & Coulomb Superposition", duration: "18:24" },
      { title: "02. Gauss's Law Symmetry Tricks", duration: "22:10" },
      { title: "03. Electric Potential & Equipotentials", duration: "19:45" },
      { title: "04. Capacitors & Dielectric Networks", duration: "24:02" },
    ],
  },
  {
    id: "p2",
    title: "GATE Math: Linear Algebra Made Simple",
    creator: "Arjun Das",
    count: 8,
    duration: "3h 05m",
    views: "2.1k",
    exam: "GATE",
    image: "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&auto=format&fit=crop&q=80",
    tracks: [
      { title: "01. Matrix Rank & Row Echelon Form", duration: "21:15" },
      { title: "02. System of Linear Equations Consistency", duration: "25:40" },
      { title: "03. Eigenvalues, Eigenvectors & Trace Rules", duration: "23:18" },
      { title: "04. Cayley-Hamilton Theorem Applications", duration: "17:50" },
    ],
  },
  {
    id: "p3",
    title: "WBJEE Chemistry: 100 Rapid-Fire Problems",
    creator: "Vikram Dev",
    count: 10,
    duration: "2h 50m",
    views: "1.9k",
    exam: "WBJEE",
    image: "https://images.unsplash.com/photo-1603126857599-f6e157fa2fe6?w=800&auto=format&fit=crop&q=80",
    tracks: [
      { title: "01. Thermodynamics Numericals Sprint", duration: "16:30" },
      { title: "02. Chemical Equilibrium & Le Chatelier", duration: "18:10" },
      { title: "03. Electrochemistry Nernst Shortcuts", duration: "15:42" },
      { title: "04. Named Organic Conversions Drill", duration: "20:05" },
    ],
  },
];

export const QUIZZES_DATA = [
  {
    id: "quiz_1",
    title: "GATE CSE: Graph Theory Basics",
    category: "GATE",
    difficulty: "Medium",
    duration: "3 min",
    questions: [
      {
        question: "What is the maximum number of edges in a simple bipartite graph with n vertices?",
        options: ["n² / 4", "n(n - 1) / 2", "n² / 2", "n log n"],
        answer: 0,
      },
      {
        question: "Which traversal technique is used to find shortest paths in an unweighted graph?",
        options: ["Depth First Search (DFS)", "Breadth First Search (BFS)", "Inorder Traversal", "Dijkstra's Algorithm"],
        answer: 1,
      },
    ],
    reward: 50,
  },
  {
    id: "quiz_2",
    title: "WBJEE Chemistry: Key Organic Reagents",
    category: "WBJEE",
    difficulty: "Easy",
    duration: "2 min",
    questions: [
      {
        question: "Which reagent is used in the Clemmensen reduction of aldehydes and ketones?",
        options: ["Zn-Hg / conc. HCl", "LiAlH₄ in dry ether", "NaBH₄ in ethanol", "NH₂NH₂ / KOH"],
        answer: 0,
      },
      {
        question: "What is the hybridisation state of the carbon atom in a carbocation?",
        options: ["sp", "sp²", "sp³", "dsp²"],
        answer: 1,
      },
    ],
    reward: 40,
  },
  {
    id: "quiz_3",
    title: "JEE Physics: Electrostatics Essentials",
    category: "JEE Mains",
    difficulty: "Medium",
    duration: "3 min",
    questions: [
      {
        question: "The electric field inside a uniformly charged hollow conducting sphere is:",
        options: ["Proportional to radius", "Constant and non-zero", "Zero everywhere inside", "Inversely proportional to r²"],
        answer: 2,
      },
      {
        question: "SI unit of electric flux is:",
        options: ["N·m²/C", "N/C", "J/C", "C·m"],
        answer: 0,
      },
    ],
    reward: 60,
  },
];

export const TOP_UP_PACKS = [
  { emd: 500, inr: 10, title: "Starter Pack", tag: "Try it" },
  { emd: 2500, inr: 45, title: "Scholar Pack", tag: "Popular", featured: true },
  { emd: 10000, inr: 160, title: "Super Saver", tag: "Best Value" },
];

export function formatRelativeTime(timestamp) {
  const diffMs = Date.now() - timestamp;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString();
}
