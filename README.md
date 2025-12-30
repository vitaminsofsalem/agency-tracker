# 🛡️ Relapse Tracker

A premium, high-performance relapse tracking application built with **React**, **TypeScript**, and **Supabase**. This tool helps you visualize your progress over a full year using a GitHub-style activity grid, providing a clear and motivating overview of your journey.

![Relapse Tracker Preview](https://raw.githubusercontent.com/jokydoky/agency-tracker/main/public/preview.png) *(Note: Replace with actual preview image if available)*

## ✨ Features

-   **📅 Year-at-a-Glance**: Beautifully visualized year grid (1 checkbox = 1 day).
-   **🔐 Secure Authentication**: Passwordless login via Supabase Email OTP.
-   **🛡️ Access Control**: Built-in email allowlist to restrict access to authorized users only.
-   **💾 Cloud Persistence**: All your data is stored securely in Supabase, not just local storage.
-   **📱 Mobile First**: Fully responsive design that feels like a native app on your phone.
-   **⚡ High Performance**: Optimistic UI updates for instant feedback when logging relapses.
-   **🎨 Dynamic Aesthetics**: Smooth animations and a premium dark-mode UI with glassmorphism effects.

## 🚀 Tech Stack

-   **Frontend**: React 18, Vite, TypeScript
-   **Styling**: Vanilla CSS (Custom Design System)
-   **Backend/Auth**: Supabase (PostgreSQL, GoTrue)
-   **Icons/Animations**: Custom SVG & CSS Keyframes

## 🛠️ Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/your-username/agency-tracker.git
cd agency-tracker
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Setup
Create a `.env.local` file in the root directory and add your Supabase credentials and allowed emails:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY=your_supabase_anon_key
VITE_ALLOWED_EMAILS=your_email@gmail.com,another_allowed_email@gmail.com
```

### 4. Supabase Database Schema
Run the following SQL in your Supabase SQL Editor to set up the required tables:

```sql
-- Table for user tracks (substances)
create table user_tracks (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  track text not null,
  label text not null,
  last_use_day date not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Table for relapse logs
create table relapses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  track text not null,
  day date not null,
  note text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, track, day)
);

-- Enable RLS
alter table user_tracks enable row level security;
alter table relapses enable row level security;

-- Policies
create policy "Users can manage their own tracks" on user_tracks
  for all using (auth.uid() = user_id);

create policy "Users can manage their own relapses" on relapses
  for all using (auth.uid() = user_id);
```

### 5. Run the development server
```bash
npm run dev
```

## 📱 Mobile Usage
The app is optimized for mobile. For the best experience, "Add to Home Screen" on your mobile browser to use it as a Progressive Web App (PWA).

## 📄 License
MIT License - feel free to use and modify for your own personal growth journey.
