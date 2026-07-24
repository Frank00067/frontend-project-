# Civic Events Frontend

HTML + Tailwind CSS + jQuery frontend for the Civic Events backend API.

## How to run

1. Serve this `frontend/` folder with any static server.
2. Set the backend base URL in `js/config.js` under `window.APP_CONFIG.apiBaseUrl`. Default assumes `http://localhost:3000/api`.
3. Open the served URL in a browser.

Suggested commands:

- `npx serve frontend`
- `python -m http.server 8080 --directory frontend`
- `live-server frontend`

## Backend

See the backend repository for database setup and API docs.

## Environment variables

Update `js/config.js`:

- `window.APP_CONFIG.apiBaseUrl`: your backend API base URL
- `window.APP_CONFIG.sessionStorage`: set to `true` if you want session-only auth storage

## Roles

- **Admin**: create/edit/delete events, announcements, promos; manage users; view dashboard stats and registrants.
- **User**: browse published content, register for events, submit feedback, edit profile, view own registrations.

Frontend enforces role-based visibility, but authorization is enforced on the backend.

## Role-based guard notes

- `js/auth.js` contains helpers `requireAuth()` and `requireAdmin()` which redirect or toast before protected UI actions.
- `js/app.js` shows/hides `.admin-only` controls after login.
- Admin-only endpoints such as dashboard stats, user toggles, event registrants, and media creation are called only after guard checks.
- Profile updates intentionally avoid sending `role` or `is_active` from the UI.

## Key pages

- Login / Signup with password strength meter and client-side validation
- Events: browse, search, create/edit/delete (admin), register, feedback, registrants (admin)
- Announcements: browse, audio playback, create/delete (admin)
- Promos: browse, video playback with captions, create/delete (admin)
- Notifications: bell badge, drawer list, mark all as read, delete (admin)
- Dashboard: admin stats and user enable/disable table
- Profile: update full name and email; role is not editable
- My events: view and cancel registrations
