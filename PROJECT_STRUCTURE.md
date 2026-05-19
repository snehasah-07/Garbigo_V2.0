# GARBIGO Project Structure

GARBIGO is an Express and MongoDB application for smart waste pickup, rewards, and role-based access for residents, collectors, and admins.

## Application Flow

- Public pages: `/`, `/about`, `/contact`, `/login`, `/registration`, `/rewards`, `/rewards-program`
- Resident pages: `/dashboard`, `/smart-request`, `/request-pickup`, `/pickup-history`, `/profile`
- Collector pages: `/collector`, `/collector-dashboard`, `/route-optimization`
- Admin pages: `/admin-dashboard`

Operational workflow:

- Residents create pickup requests with waste type, estimated weight/size, address, date, and time window.
- The system auto-assigns the least-loaded active collector when one is available.
- Admins review demand, assign collectors, approve/reject work, monitor complaints, and review activity from the admin dashboard.
- Collectors see available or assigned jobs, route queue, assigned complaints, and move work through scheduled, in-progress, completed, or missed states.
- Residents can track history, cancel eligible requests, submit complaints, and read notifications. Signup, login, pickup creation, status changes, assignments, complaints, and proof events are logged in MongoDB activity records.

Unauthenticated users are redirected to `/login?next=<requested-path>`. After login, users are sent to the requested page only if their role can access it; otherwise they are sent to their role home:

- `user` -> `/dashboard`
- `collector` -> `/collector`
- `admin` -> `/admin-dashboard`

## Folder Layout

```text
src/
  app.js                 Express app composition
  index.js               Server startup
  config/                Environment, roles, and page route definitions
  db/                    MongoDB connection
  middlewares/           API auth, page auth, validation, upload, errors
  models/                Mongoose schemas
  modules/               Feature modules with controllers and routes
    admin/
    complaints/
    notifications/
    pickups/
    users/
    rewards/
  routes/                API and page route composition
  services/              External integrations such as email
  utils/                 Shared response/error/cloudinary helpers
  views/                 HTML pages served by Express

public/
  assets/                Static image/vector assets
  scripts/               Browser-side shared behavior
  styles/                Global styles
```

## Email Notifications

Signup and login notifications are sent through SMTP when configured. In local development, email is skipped unless explicitly enabled.
Pickup creation and pickup status updates also send notifications when SMTP is configured.

Required `.env` values:

```env
EMAIL_NOTIFICATIONS_ENABLED=true
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SMTP_FROM=GARBIGO <no-reply@example.com>
```

Use app passwords or provider-issued SMTP credentials. Do not commit real secrets.

## Admin Account Bootstrap

Public registration supports resident and collector accounts. Admin registration requires `ADMIN_SIGNUP_CODE` to be set in the environment and supplied by a trusted bootstrap script or admin-only tool. The public registration page does not expose admin signup.
