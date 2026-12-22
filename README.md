<p align="center">
  <img src="docs/banner.svg" alt="TourMate Banner" width="100%" />
</p>

<p align="center">
  <a href="https://tourmate-22.web.app"><img src="https://img.shields.io/badge/Live_Demo-tourmate--22.web.app-1F6FEB?style=for-the-badge&logo=firebase&logoColor=white" alt="Live Demo" /></a>
  <img src="https://img.shields.io/badge/License-MIT-0D9488?style=for-the-badge" alt="MIT License" />
  <img src="https://img.shields.io/badge/PWA-Ready-1F6FEB?style=for-the-badge&logo=pwa&logoColor=white" alt="PWA Ready" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase" />
  <img src="https://img.shields.io/badge/Zustand-5-2C2C2C?style=flat-square" alt="Zustand" />
</p>

---

## Overview

**TourMate** is a real-time group tour management web application built for travel groups and friends. It brings shared budget tracking, itinerary roadmapping, role-based access control, and group announcements into a single synchronized room.

Live Application: **[https://tourmate-22.web.app](https://tourmate-22.web.app)**

---

## System Architecture

```mermaid
flowchart LR
    User[Browser / Installed PWA] --> React[React + TypeScript + Tailwind]
    React --> Router[React Router]
    React --> Store[Zustand Stores]
    React --> FirebaseSDK[Firebase Web SDK]
    FirebaseSDK --> Auth[Firebase Auth - Google]
    FirebaseSDK --> Firestore[Cloud Firestore]
    Firestore --> Rules[Role-Based Security Rules]
    GitHub[GitHub Actions] -->|Build & Deploy| Hosting[Firebase Hosting]
```

### Firestore Data Model

```mermaid
erDiagram
    USERS {
        string uid PK
        string displayName
        string email
        string photoURL
        timestamp createdAt
    }

    ROOMS {
        string id PK
        string name
        string destination
        timestamp startDate
        timestamp endDate
        string inviteCode
        string leaderId FK
        array memberIds
        map memberRoles
    }

    INVITE_CODES {
        string code PK
        string roomId FK
        timestamp createdAt
    }

    TRANSACTIONS {
        string id PK
        string type "collection | expense"
        number amount
        string description
        string memberId FK
        string createdBy FK
        timestamp createdAt
    }

    SPOTS {
        string id PK
        string name
        string location
        timestamp plannedAt
        string notes
        number estimatedCost
        int order
        boolean completed
        timestamp completedAt
    }

    NOTICES {
        string id PK
        string title
        string body
        boolean pinned
        string createdBy FK
        timestamp createdAt
    }

    ROOMS ||--o{ TRANSACTIONS : "subcollection"
    ROOMS ||--o{ SPOTS : "subcollection"
    ROOMS ||--o{ NOTICES : "subcollection"
    ROOMS ||--|| INVITE_CODES : "mirror lookup"
    USERS ||--o{ ROOMS : "memberIds"
```

---

## How to Use TourMate (User Guide)

No installation or terminal commands are needed for regular users. TourMate runs directly in any modern browser and can be installed as an app on mobile or desktop.

### 1. Sign In
1. Open [https://tourmate-22.web.app](https://tourmate-22.web.app).
2. Click **Continue with Google** and select your Google account.
3. Your user profile is created automatically on your first sign-in.

### 2. Create or Join a Tour Room
- **As Tour Leader:**
  1. Click **Create room** on the dashboard.
  2. Enter the tour name, destination, start date, and end date.
  3. Submit the form. You are added as the room **Leader** automatically.
  4. An 8-character **Invite code** is generated for your room. Click **Copy** and share it with your group.
- **As Group Member:**
  1. Sign in with your own Google account.
  2. Click **Join room**.
  3. Enter the 8-character invite code given by the leader.

### 3. Assign Member Roles (Leader Only)
Open the room and go to the **Overview** tab. The leader can assign roles from the dropdown menu next to each member:
- **Leader:** Full room control, role assignment, and notice pinning.
- **Treasurer:** Manages budget collections and expenses.
- **Planner:** Manages tour spots on the roadmap.
- **Member:** Views all room details and posts notices.

### 4. Track Shared Budget (Leader and Treasurer)
Open the **Budget** tab:
- **Add Collection:** Record money received from a specific member into the shared pool (for example, 500 BDT per member).
- **Add Expense:** Record money spent from the pool (for example, hotel or transport).
- **Automatic Calculation:** The app calculates total collected, total spent, remaining pool balance, each member's fair share, and individual balances automatically.
- All members see live updates; only the leader and treasurer can add or delete entries.

### 5. Manage Tour Roadmap (Leader and Planner)
Open the **Roadmap** tab:
- Click **Add spot** to add destinations with location, planned date and time, estimated cost, and notes.
- Spots are displayed along a timeline in order.
- When a spot is finished, click **Mark done**. The spot receives a checkmark, dims with a strikethrough, and the overall progress bar updates.
- Spots can be edited or removed at any time by the leader or planner.

### 6. Share Notices and Announcements
Open the **Notice** tab:
- Any room member can click **Post a notice**.
- The leader can **Pin** important notices to keep them highlighted at the top.
- Authors and leaders can edit or delete notices.

### 7. Install as an App and Toggle Theme
- TourMate is a Progressive Web App (PWA). Use the browser install prompt or **Add to Home Screen** to install it on Android, iOS, or desktop.
- Click **Switch to dark** or **Switch to light** in the header to change the appearance. Your preference is saved automatically.

---

## Role Permission Matrix

| Capability | Leader | Treasurer | Planner | Member |
| --- | :---: | :---: | :---: | :---: |
| Create room and share invite code | Yes | No | No | No |
| Assign or change member roles | Yes | No | No | No |
| View room, budget, roadmap, and notices | Yes | Yes | Yes | Yes |
| Add or delete budget transactions | Yes | Yes | No | No |
| Add, edit, complete, or delete roadmap spots | Yes | No | Yes | No |
| Post notices | Yes | Yes | Yes | Yes |
| Pin or unpin notices | Yes | No | No | No |
| Edit own notice | Yes | Yes | Yes | Yes |
| Delete any notice | Yes | Own only | Own only | Own only |

---

## Core Features

- **Google Authentication:** Single-click sign-in via Firebase Authentication with automatic Firestore profile creation.
- **Room and Invite System:** Unique 8-character invite codes with one-click copy and atomic room plus invite mirror creation.
- **Role-Based Access Control:** Four roles (Leader, Treasurer, Planner, Member) enforced in both UI and Firestore Security Rules.
- **Shared Budget Tracking:** Collections, expenses, per-member share calculation, balance settlement indicators, and live history.
- **Interactive Roadmap:** Timeline of planned spots with completion checkmarks, edit/delete actions, and progress percentage.
- **Notice Board:** Real-time announcements with leader-only pinning and author/leader edit controls.
- **Theme Support:** Light and dark modes with local storage persistence.
- **Installable PWA:** Offline application shell, web app manifest, and home-screen installation support.

---

## Security Model

Firestore Security Rules enforce strict access boundaries at the database layer:

1. **User Profiles (`users/{uid}`):** Readable by authenticated users for member lists; writable only by the document owner.
2. **Room Privacy (`rooms/{roomId}`):** Readable only by users listed in `memberIds`. Non-members cannot read room documents or subcollections even if they know the room ID.
3. **Invite Code Isolation (`inviteCodes/{code}`):** Stored in a separate collection that allows exact document `get` only. Non-members cannot list or enumerate invite codes.
4. **Self-Join Protection:** When joining via invite code, a non-member can only add their own `uid` with the `member` role without modifying other fields or existing member roles.
5. **Subcollection Permissions:**
   - `transactions`: write restricted to Leader or Treasurer.
   - `spots`: write restricted to Leader or Planner.
   - `notices`: create allowed for members; pin restricted to Leader; edit/delete restricted to creator or Leader.

---

## Project Structure

```text
tourmate/
├── docs/
│   └── banner.svg
├── public/
│   └── icon.svg
├── src/
│   ├── app/
│   │   └── router.tsx
│   ├── config/
│   │   └── firebase.ts
│   ├── features/
│   │   ├── auth/
│   │   ├── budget/
│   │   ├── itinerary/
│   │   ├── notice/
│   │   └── room/
│   ├── shared/
│   │   ├── components/
│   │   ├── stores/
│   │   └── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .firebaserc
├── firebase.json
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Developer Setup

### Prerequisites
- Node.js 18.18 or higher
- npm
- A Firebase project with Google Authentication, Cloud Firestore, and Firebase Hosting enabled

### Installation
1. Clone the repository:
   `git clone https://github.com/mdshafiulalamsagar/tourmate.git`
2. Enter the project directory:
   `cd tourmate`
3. Install dependencies:
   `npm install`
4. Copy `.env.example` to `.env` and fill in your Firebase Web App credentials:
   `VITE_FIREBASE_API_KEY`
   `VITE_FIREBASE_AUTH_DOMAIN`
   `VITE_FIREBASE_PROJECT_ID`
   `VITE_FIREBASE_STORAGE_BUCKET`
   `VITE_FIREBASE_MESSAGING_SENDER_ID`
   `VITE_FIREBASE_APP_ID`
   `VITE_FIREBASE_MEASUREMENT_ID`
5. Start the development server:
   `npm run dev`
6. Build for production:
   `npm run build`

### Continuous Deployment
Pushing to the `main` branch triggers the GitHub Actions workflow at `.github/workflows/firebase-hosting-merge.yml`, which builds the project and deploys `dist/` to Firebase Hosting.

Required GitHub Actions repository secrets:
- `ENV_FILE`: Full contents of the `.env` file
- `FIREBASE_SERVICE_ACCOUNT_TOURMATE_22`: Firebase service account JSON key

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI Framework | React 19 + TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS v4 |
| State Management | Zustand |
| Routing | React Router v7 |
| Authentication | Firebase Authentication (Google) |
| Database | Cloud Firestore |
| PWA | vite-plugin-pwa |
| CI/CD & Hosting | GitHub Actions + Firebase Hosting |

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.