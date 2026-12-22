# TourMate

TourMate is a web-based group tour management application that helps friends and travel groups organize trips, track shared budgets, plan travel roadmaps, and share important notices in real time.

**Live Website:** [https://tourmate-22.web.app](https://tourmate-22.web.app)

---

## How to Get Started (User Guide)

No software installation or terminal commands are required. TourMate runs directly in your web browser on both mobile and desktop devices.

### 1. Sign In with Google
- Open [https://tourmate-22.web.app](https://tourmate-22.web.app) in any modern browser (Chrome, Firefox, Edge, or Safari).
- Click **Continue with Google** and select your Google account.
- Your profile is created automatically on first sign-in.

### 2. Create or Join a Tour Room
- **If you are the Tour Leader:**
  - Click **Create room**.
  - Enter the tour name, destination, start date, and end date, then submit.
  - You will be added as the room **Leader** automatically.
  - An 8-character **Invite code** will be generated. Click **Copy** to share it with your travel group.
- **If you are a Group Member:**
  - Sign in with your own Google account.
  - Click **Join room** on the dashboard.
  - Enter the 8-character invite code shared by the leader and submit.

### 3. Assign Roles (Leader Only)
Inside the room, open the **Overview** tab. The leader can assign roles to other members from the dropdown next to each member's name:
- **Leader:** Owns the room and can manage everything.
- **Treasurer:** Handles money collection and expenses in the Budget tab.
- **Planner:** Plans and updates tour spots in the Roadmap tab.
- **Member:** Views all updates and can post notices.

### 4. Manage Shared Budget (Leader & Treasurer)
Open the **Budget** tab:
- **Collection Entry:** Select the member and amount (for example, 500 BDT from each member) to record who contributed money into the shared pool.
- **Expense Entry:** Record any money spent from the pool (for example, hotel booking, transport, or food).
- **Automatic Calculation:** The app automatically calculates total collected, total spent, remaining pool balance, each member's fair share, and individual balance (whether a member needs to pay more or will receive a refund).
- All room members can view the budget and history in real time; only the leader and treasurer can add or delete entries.

### 5. Plan the Travel Roadmap (Leader & Planner)
Open the **Roadmap** tab:
- Click **Add spot** to add places to visit with location, planned date/time, estimated cost, and notes.
- Spots appear in chronological order along a timeline.
- When a spot is visited, click **Mark done**. The spot is marked with a checkmark, dimmed with a strikethrough, and the overall tour progress bar updates automatically.
- Spots can be edited or removed anytime by the leader or planner.

### 6. Share Notices and Announcements
Open the **Notice** tab:
- Any room member can click **Post a notice** to share important updates or reminders.
- The leader can **Pin** critical notices so they stay highlighted at the top of the board.
- Authors and the leader can edit or delete notices.

### 7. Install as an App on Mobile or Desktop (Optional)
TourMate is a Progressive Web App (PWA):
- On Android (Chrome) or Desktop (Chrome/Edge), click the install icon in the address bar or choose **Install TourMate** / **Add to Home Screen** from the browser menu.
- It opens in a standalone full-screen window like a native app.
- Use the **Switch to dark / light** button to change the theme at any time.

---

## Core Features

- Google Sign-In authentication and automatic user profile management
- Room creation with unique 8-character invite codes and copy-to-clipboard support
- Role-based permissions (Leader, Treasurer, Planner, Member)
- Real-time shared budget tracking with automatic per-member share and balance calculation
- Roadmap timeline for tour spots with completion checkmarks and progress bar
- Notice board with leader-only pinning and real-time updates
- Light and dark theme toggle with persistent preference
- Installable PWA support for mobile and desktop
- Strict Firestore Security Rules for room privacy and role enforcement

---

## Roles and Permissions

| Action | Leader | Treasurer | Planner | Member |
| --- | --- | --- | --- | --- |
| Create room / Share invite code | Yes | No | No | No |
| Assign or change member roles | Yes | No | No | No |
| View room, roadmap, budget, notices | Yes | Yes | Yes | Yes |
| Add / delete budget entries | Yes | Yes | No | No |
| Add / edit / complete roadmap spots | Yes | No | Yes | No |
| Post notices | Yes | Yes | Yes | Yes |
| Pin / unpin notices | Yes | No | No | No |
| Edit own notice | Yes | Yes | Yes | Yes |
| Delete any notice | Yes | Own only | Own only | Own only |

---

## Technology Stack

- Frontend: React, TypeScript, Vite
- Styling: Tailwind CSS
- State Management: Zustand
- Routing: React Router
- Backend and Database: Firebase Authentication, Cloud Firestore
- PWA Support: vite-plugin-pwa
- Hosting and CI/CD: Firebase Hosting, GitHub Actions

---

## Privacy and Security

- Only room members can read a room document and its subcollections.
- Invite codes are stored in a separate lookup collection that only allows exact code lookups, preventing unauthorized users from listing or browsing rooms.
- Joining via invite code only allows adding the authenticated user as a regular member without modifying other room settings.
- Role-based Firestore Security Rules enforce budget, roadmap, and notice permissions at the database level.

---

## Local Development (For Developers)

If you want to run or modify the source code locally:
1. Install Node.js (version 18 or higher).
2. Clone the repository: git clone https://github.com/mdshafiulalamsagar/tourmate.git
3. Run: npm install
4. Create a .env file in the project root with the Firebase configuration keys (VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID, VITE_FIREBASE_APP_ID, VITE_FIREBASE_MEASUREMENT_ID).
5. Run: npm run dev to start the local development server.
6. Run: npm run build to generate the production build in the dist folder.