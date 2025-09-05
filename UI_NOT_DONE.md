# UI Features Not Yet Implemented: User Profile & Permissions

This document lists the user interface features related to the new enterprise roles and permissions system that are **not yet implemented** or are only partially complete in the current frontend codebase.

---
- [ ] **Hide/Show Features Based on Permissions**

## 1. Permissions-Based UI Controls
  - Many pages (Tasks, Projects, Teams, Reports, Admin, etc.) do not yet conditionally render buttons, actions, or sections based on the user's permissions.
  - Example: "Create Task" button should only be visible if user has `TASK_CREATE` permission.
- [ ] **Disable UI Elements for Insufficient Permissions**
  - Actions like edit, delete, assign, or manage roles are not disabled/grayed out for users lacking the required permission.

## 2. User Profile Page
- [x] **Display User Permissions**
  - The profile UI now shows a list of the user's effective permissions as badges. (2025-08-19)
- [x] **Display All Roles**
  - All user roles are now listed and rendered as colored badges. (2025-08-19)
- [x] **Role/Permission Badges/Chips**
  - Visual badges for roles and permissions are displayed on the profile page. (2025-08-19)

## 3. Admin/User Management
- [ ] **Role & Permission Management UI**
  - No UI for admins to assign/remove roles or manage permissions for users from the frontend.
- [ ] **Permission Matrix/Table**
  - No permission matrix or table for admins to see which roles have which permissions.

## 4. Audit Log & Activity Feed
- [ ] **Audit Log UI**
  - No UI exists for viewing audit log entries (who did what, when, etc.).
- [ ] **User/Team Activity Feed**
  - No UI for recent actions by user/team (planned for team activity feeds).

## 5. Notification & Feedback
- [ ] **Permission Error Feedback**
  - No user feedback (e.g., toast, modal) when a user attempts an action they do not have permission for.

---

## Summary Table
| Feature Area         | UI Element/Feature                      | Status          |
|---------------------|-----------------------------------------|-----------------|
| Permissions Control | Show/hide/disable UI by permission      | ❌ Not done     |
| Profile Page        | Show all roles and permissions          | ✅ Done         |
| Profile Page        | Role/permission badges                  | ✅ Done         |
| Admin Management    | Role/permission assignment UI           | ❌ Not done     |
| Admin Management    | Permission matrix/table                  | ❌ Not done     |
| Audit Log           | Audit log viewer                        | ❌ Not done     |
| Activity Feed       | User/team activity feed                  | ❌ Not done     |
| Feedback            | Permission error feedback                | ❌ Not done     |

---

## Recommendations
- Prioritize implementing permissions-based UI controls for critical actions.
- Add user-friendly feedback for permission errors.
- Expose role and permission information clearly in the profile and admin UI.
- Plan for audit log and activity feed UIs as backend support becomes available.
