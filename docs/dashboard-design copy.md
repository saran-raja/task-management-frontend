# Dashboard Design Documentation

_Last updated: 2025-08-21_

## Overview
This document describes the current design, layout, and key components of the Task Management Dashboard as implemented in the frontend.

---

## Layout Structure

- **Main Container:**
  - Uses a flex layout with two main sections:
    - **Main Content (left, flexible width)**
    - **Right Panel (fixed width, 320px)**

### Main Content (Left)
- **Recent Projects Card**
  - Title: `Recent Projects`
  - Height: 300px
  - Shows up to 4 recent projects with progress bars and project status tags
  - Each project displays:
    - Name (linked to project details)
    - Status (ACTIVE/PLANNED/COMPLETED/ON_HOLD/CANCELLED)
    - Creation date
    - Task completion progress bar

- **Project Status Pie Chart**
  - Title: `🥧 Project Status`
  - Height: 350px
  - Pie chart showing the distribution of project statuses

### Right Panel
- **Upcoming Deadlines Card**
  - Title: `Upcoming Deadlines`
  - Lists upcoming tasks with due dates

- **Recent Activity Feed**
  - Title: `Recent Activity`
  - Displays a list of the 5 most recent notifications/activities
  - Activity types: meetings, task completions, overdue notices, project/team updates
  - Each item shows:
    - Icon by activity type
    - Activity label
    - Timestamp (relative, e.g., '2 hours ago')

---

## Components Removed (for reference)
- Quick Actions card (previously allowed quick project/task/team creation)
- Quick Stats card (previously showed tasks today, completion rate, active projects)
- Weekly Activity chart
- Task Completion Trend chart
- "My Tasks" card

---

## Design Principles
- Uses Ant Design components for cards, lists, tags, avatars, progress bars, and skeletons
- Responsive flex layout for main content and right panel
- Minimal, clean, and focused dashboard with only key summary and activity components
- All data is fetched live from backend APIs using RTK Query hooks

---

## Future Improvements (Suggestions)
- Add filters or pagination to the Recent Activity Feed
- Allow customization of visible dashboard cards per user
- Add more project/team analytics or charts as needed

---

## File References
- Main dashboard page: `src/pages/dashboard/DashboardPage.tsx`
- Recent Activity Feed: `src/components/dashboard/RecentActivityFeed.tsx`

---

_This document should be updated whenever the dashboard layout or major components change._
