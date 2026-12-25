export const WHATSAPP_COMMUNITY_LINK = "https://chat.whatsapp.com/StudcrackOfficialHub";

export const EXAMS_LIST = ["GATE", "WBJEE", "JEE Mains", "JEE Advanced", "NEET", "B.Tech", "Board", "UPSC", "CAT", "Other"];
export const COLLEGES_LIST = ["NSEC", "IIT", "NIT", "JU", "CU", "MAKAUT", "MSIT", "TIST", "Other"];
export const SUBJECTS_LIST = [
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Computer Science",
  "Algorithms & DS",
  "DBMS",
  "Operating Systems",
  "Electronics",
  "English / Aptitude",
  "General / Other",
];

export const MATERIAL_TYPES = [
  { id: "NOTE", label: "Study Note", short: "Notes" },
  { id: "LECTURE", label: "Lecture", short: "Lectures" },
  { id: "PYQ", label: "PYQ Paper", short: "PYQs" },
  { id: "PLAYLIST", label: "Playlist", short: "Playlists" },
];

export const FEED_CATEGORIES = ["All", "Notes", "Lectures", "PYQs", "Playlists", "Following", "Quizzes"];

export const COVER_THEMES = [
  { name: "Indigo Dusk", val: "from-indigo-600 via-blue-600 to-cyan-500" },
  { name: "Sunset Ember", val: "from-rose-500 via-orange-500 to-amber-400" },
  { name: "Emerald Jade", val: "from-emerald-600 via-teal-500 to-cyan-400" },
  { name: "Obsidian Sky", val: "from-slate-900 via-indigo-950 to-slate-800" },
  { name: "Violet Aurora", val: "from-purple-600 via-fuchsia-500 to-indigo-500" },
  { name: "Coastal Teal", val: "from-sky-600 via-cyan-600 to-emerald-500" },
];

export const TYPE_GRADIENTS = {
  NOTE: "from-indigo-600 via-blue-600 to-sky-500",
  LECTURE: "from-rose-600 via-orange-500 to-amber-500",
  PYQ: "from-emerald-600 via-teal-600 to-cyan-500",
  PLAYLIST: "from-violet-600 via-purple-600 to-fuchsia-500",
  QUIZ: "from-amber-500 via-orange-500 to-rose-500",
};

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

export const TOP_UP_PACKS = [
  { emd: 500, inr: 10, title: "Starter Pack", tag: "Try it" },
  { emd: 2500, inr: 45, title: "Scholar Pack", tag: "Popular", featured: true },
  { emd: 10000, inr: 160, title: "Super Saver", tag: "Best Value" },
];

export function formatRelativeTime(timestamp) {
  if (!timestamp) return "Just now";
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

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function extractYouTubeId(url) {
  if (!url) return null;
  const trimmed = String(url).trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /youtube\.com\/watch\?.*&v=([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

export function extractYouTubePlaylistId(url) {
  if (!url) return null;
  const m = String(url).match(/[?&]list=([A-Za-z0-9_-]+)/);
  return m?.[1] || null;
}

export function getMaterialThumbnail(item) {
  if (item?.thumbnailUrl) return item.thumbnailUrl;
  const ytId = extractYouTubeId(item?.externalUrl);
  if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  return null;
}
