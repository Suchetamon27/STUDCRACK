# STUDCRACK🎓

Studcrack is a modern, responsive, and gamified study platform designed for board and entrance exam aspirants (e.g. GATE, WBJEE, JEE Mains & Adv, NEET). It helps students share study materials, earn rewards (Emeralds - EMD), manage their preparation schedule, and unlock premium notes and courses. 
---
## 🌟 Key Features
- **Responsive Viewport Design**: A fully unified adaptive layout with persisted Light/Dark mode. It presents a sleek navigation Sidebar, sticky frosted header, and dedicated Study Hub on desktop viewports and an elegant bottom navigation bar on mobile viewports.
- **User Accounts & Profile Photos**: Real Sign Up, Log In, and Log Out support (Email/Password & Google Sign-In via Firebase Auth, or multi-account SHA-256 local auth). Includes live **Camera** capture and **Photos** gallery upload for cropped profile pictures.
- **Dual-Mode Sync Layer**: Zero dummy data — works out-of-the-box locally using `LocalStorage`, `IndexedDB` (for real uploaded files), and `BroadcastChannel` cross-tab live sync, while automatically syncing in real-time with Firestore, Firebase Auth, and Firebase Storage when configured (via env vars or in-app Cloud Sync settings).
- **Real Study Materials, Lectures & PYQs**: Upload actual PDFs, images, docs, slides, YouTube lecture/playlist links (with embedded player), and PYQ papers with exam year & shift tags, inline previews, downloads, live views/likes, and author delete controls.
- **Live Leaderboard**: Ranks real registered users dynamically by **Emeralds**, **Uploads**, or **Referrals**.
- **Interactive Quizzes**: Create and take real MCQ study quizzes. Answering questions perfectly grants Emeralds (EMD) and updates user notifications.
- **Formula Notebook**: A private formula sheets tracker where students can store study notes, cheat formulas, and definitions by categories.
- **Study Planner**: A target scheduler with custom category tags and date fields. Displays completion progress bars dynamically.
- **Offline Library Cache**: Cache public notes for offline reading. Cached materials are stored locally and accessible at any time.
- **EMD Wallet & UPI Payments**:
  - **Premium Unlock**: Unlock premium study materials or courses using UPI payments (dynamic QR codes, `upi://pay` deep links, and UTR submission) or EMD credits.
  - **Deposit Top-up**: Buy additional EMD credits via UPI QR / app intent with configurable merchant UPI details and optional backend verification API.
  - **Redeem UPI**: Strict UPI VPA validation and balance lock (`min 500 EMD / ₹10`) into a real `Pending Review` → `Paid (UTR)` / `Reject & Refund` payout queue with optional backend Payout API webhook support (RazorpayX / Cashfree / Cloud Functions) and a transaction ledger log.
- **Daily Login Streak**: Tracks consecutive daily logins, increments streaks, and credits EMD bonuses.
- **Refer & Earn**: Unique referral codes for students to claim EMD bonuses when inviting friends.
- **Inbox Notifications**: Local and cloud notifications for login streaks, quiz completions, and payment confirmations.
---
## 🛠️ Tech Stack
- **Frontend Core**: React 18, HTML5, Vanilla JavaScript
- **Styling**: Tailwind CSS 3 (configured with custom typography & glassmorphism components)
- **Bundler**: Vite 5
- **Backend Database (Optional)**: Firebase Firestore, Authentication & Storage (plus optional HTTPS Payout Webhook API)
---
## 🏗️ System Architecture
The following diagram maps the structural flow of the Studcrack platform:
```mermaid
graph TD
    A[index.html Entry Point] --> B[src/main.jsx Mount Module]
    B --> C[src/App.jsx Main Application]
    
    C --> D[Dual-Mode Sync Layer]
    D -->|Firebase Available| E[Firestore Live DB, Auth & Storage]
    D -->|Firebase Missing/Offline| F[LocalStorage + IndexedDB + BroadcastChannel]
    
    C --> G[Responsive Layout Container]
    G -->|Desktop Width >= 1024px| H[Sleek Sidebar Navigation + Multi-Column Grid]
    G -->|Mobile Width < 1024px| I[Top Header + Floating FAB + Bottom Navigation Bar]
    
    C --> O[Modal Ecosystem]
    O --> P[UPI Payments, Payout Queue & Wallet Top-up]
    O --> Q[Engagement: Planner, Notebook, Cached Library]
    O --> R[Modals: Auth & Camera Picker, Real Upload, Quiz Creator, Spin Wheel, Cloud Setup]
```
### Core Architecture Highlights
1. **Dual-Mode Persistence Wrapper**: Intercepts read/write triggers and diverts state sync either to Firestore collections (`users`, `notes`, `quizzes`, `profiles`, `payouts`) and Firebase Storage, or local state coupled with `localStorage`, `IndexedDB`, and `BroadcastChannel`.
2. **Responsive Screen Modes**: Built mobile-first with Light/Dark theme support. When screen widths match `lg` (1024px) and higher, the page attaches a fixed sidebar column and switches grids to multiple columns with a contextual right rail.
3. **UPI Payment & Payout Workflow**: Generates dynamic QR codes and `upi://pay` deep links using configurable merchant UPI details. Validates VPAs strictly, locks EMD on withdrawal into a `Pending Review` payout queue (`Paid` with UTR or `Rejected` with automatic refund), and supports connecting an external HTTPS backend webhook for automated real-bank disbursements.
---
## 🚀 Getting Started
### Prerequisites
Make sure you have **Node.js** (v18 or higher) and **npm** installed on your system.
### Installation
1. Clone or extract the repository folder.
2. Open your terminal in the project directory and run:
   ```bash
   npm install
   ```
### Running Locally
To launch the development server and view the project in your browser, run:
   ```bash
   npm run dev
   ```
### Building for Production
To compile and optimize the assets for live hosting platforms (Netlify, Vercel, Firebase Hosting, etc.):
   ```bash
   npm run build
   ```
---
## 📂 Codebase Overview
### Project Directory Structure
```text
STUDCRACK/
├── .github/workflows/
│   └── deploy.yml              # GitHub Pages CI/CD build & deploy workflow
├── index.html                  # Core HTML layout & Font Loader
├── package.json                # Project dependencies & Dev scripts
├── vite.config.js              # Vite React bundler config (relative base path)
├── tailwind.config.js          # Tailwind utility-class & dark mode mapper
├── postcss.config.js           # PostCSS autoprefixer builder
├── .gitignore                  # Ignore node_modules, dist & local env files
├── README.md                   # Documentation guide
└── src/
    ├── main.jsx                # React app mount module
    ├── index.css               # Tailwind baseline CSS, animations & scrollbars
    ├── App.jsx                 # Root state controller, auth/sync layer & layout shell
    ├── data/
    │   └── seedData.js         # App constants, exam/subject lists & media helpers
    ├── services/
    │   ├── firebase.js         # Safe dual-mode Firebase initialization & config store
    │   ├── authService.js      # Local salted SHA-256 multi-account auth helpers
    │   └── storage.js          # IndexedDB file storage & BroadcastChannel sync
    └── components/
        ├── ui/                 # Primitives, SpinWheel (SVG) & AvatarPicker (Camera/Photos)
        ├── layout/             # Sidebar, Header & BottomNav
        ├── cards/              # MaterialCard & QuizCard
        ├── views/              # SplashScreen, Feed, Discover, StudyHub, Ranking & Profile
        └── modals/             # AuthModal & ModalSystem (Upload, Viewer, Wallet, Cloud Setup)
```
- [index.html](index.html): Entry point HTML document loading Outfit & Inter fonts.
- [vite.config.js](vite.config.js): Bundler configurations with relative `base: './'` for GitHub Pages.
- [tailwind.config.js](tailwind.config.js): Tailwind content paths, custom theme tokens, and class-based dark mode.
- [src/main.jsx](src/main.jsx): React client mounting script.
- [src/index.css](src/index.css): Global classes, animations, glass surfaces, and Tailwind directives.
- [src/App.jsx](src/App.jsx): Primary state controller, layout shell, auth/sync logic, and component routing.
- [src/services/](src/services/): Firebase initialization, local multi-account auth, IndexedDB binary file storage, and cross-tab sync.
- [src/components/](src/components/): Modular UI primitives, camera/photo avatar picker, navigation layout, views, and modals.
---
### 🤝 Contributing
We welcome contributions!

- Fork the project.
- Create your feature branch (git checkout -b feature/amazing-feature).
- Commit your changes (git commit -m 'Add some amazing feature').
- Push to the branch (git push origin feature/amazing-feature).
- Open a Pull Request.
---

### 📊 Project 
Made with ❤️ for students worldwide ⭐ Star us on GitHub — it motivates us a lot!


© STUDCRACK Tech 2026. All rights reserved.
