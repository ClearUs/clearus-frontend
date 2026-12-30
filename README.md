# ClearUs

ClearUs takes a university's clearance process online. Students upload their documents once and follow each step to a final sign off. Officers review submissions, and the Registry sets up the process and tracks it across every unit.

This repository is the web frontend: the public site, sign in, the student and staff dashboards, and the email templates.

![ClearUs overview: student, registry admin and mobile screens](showcase/clearus-01-overview.jpg)

**Contents:** [Showcase](#showcase) · [Getting started](#getting-started) · [Architecture](#architecture) · [Project structure](#project-structure) · [API status](#api-status) · [Contributing](#contributing)

## Showcase

All screens use sample data.

### Public pages

![Landing page, school directory and request a school](showcase/clearus-02-public-pages.jpg)

### Clearance builder

![Creating, editing and publishing clearances](showcase/clearus-05-clearance-builder.jpg)

### System screens

![Session expired, no access, not found, server error and unregistered school](showcase/clearus-06-system-screens.jpg)

<details>
<summary><strong>Officer workspace</strong></summary>

![Officer dashboard, clearance queue and submission review](showcase/clearus-03-staff-officer.jpg)

</details>

<details>
<summary><strong>Registry admin workspace</strong></summary>

![Admin dashboard, units, students and audit log](showcase/clearus-04-staff-admin.jpg)

</details>

<details>
<summary><strong>Emails</strong></summary>

![Email templates on desktop and mobile](showcase/clearus-07-emails.jpg)

</details>

## Getting started

You need Node.js 20.9 or later.

```bash
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). No settings are needed to look around, because demo mode is on.

| Page | Address |
| --- | --- |
| Landing page | `/` |
| School directory | `/directory` |
| Request a school | `/request-school` |
| Student sign in | `/auth/DEMO` |
| Student registration | `/auth/DEMO/register` |
| Staff sign in | `/auth/DEMO/staff` |
| Student dashboard | `/student/DEMO` |
| Bursary officer | `/staff/DEMO` |
| Department officer | `/staff/DEMO?as=department` |
| Registry admin | `/staff/DEMO?as=admin` |
| Staff invite | `/staff/DEMO/set-password` |
| Student invite | `/student/DEMO/set-password` |

Other school codes work too, such as `FUTO` or `UNILAG`. Add `?state=loading`, `error`, `empty`, `401`, `403` or `500` to a staff address to see that state.

### Environment variables

Put these in `.env.local`. All are optional in development.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_DOMAIN` | Main domain, such as `clearus.tech`. Turns on school subdomains. |
| `NEXT_PUBLIC_API_DOMAIN` | API domain. Each school's API is at `<school>-api.<domain>`. |
| `NEXT_PUBLIC_API_BASE_URL` | API address to use when no school is known. |
| `NEXT_PUBLIC_DEV_MODE` | `true` or `false` to force simulated responses on or off. Has no effect while demo mode is on. |

### Demo mode

> [!WARNING]
> `TEMPORARY_PRESENTATION_DEMO_MODE` in [`lib/mode.ts`](lib/mode.ts) is currently `true`. It opens the dashboards without signing in, in production too. Set it to `false` before real users sign in.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint |
| `npx tsc --noEmit` | Check types |
| `node emails/build.mjs` | Rebuild the email templates |

## Architecture

**Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and Framer Motion.

### Overview

The browser only talks to the Next.js app, which passes requests on to the API of the right school.

```mermaid
flowchart LR
    Browser([Browser])

    subgraph Next["Next.js app"]
        Proxy["proxy.ts<br/>finds the school"]
        Pages["Pages<br/>check the role on the server"]
        Auth["/api/auth/*<br/>sign in and session"]
        Forward["/api/proxy/*<br/>adds the token"]
    end

    API[("School API<br/>school-api.domain")]

    Browser -->|page| Proxy --> Pages
    Browser -->|sign in| Auth --> API
    Browser -->|data| Forward --> API
```

### One address per school

Every school has its own subdomain. [`proxy.ts`](proxy.ts) turns the subdomain into a school code, so pages only need to read `[code]` from their path.

| Visitor opens | App shows |
| --- | --- |
| `futo.clearus.tech` | `/auth/futo` |
| `futo.clearus.tech/student` | `/student/futo` |
| `futo.clearus.tech/staff` | `/staff/futo` |
| `clearus.tech/student/futo` | Redirects to `futo.clearus.tech/student` |

Without `NEXT_PUBLIC_APP_DOMAIN`, as in local development, use the path form directly.

### Sign in and sessions

```mermaid
sequenceDiagram
    actor User
    participant App as Next.js app
    participant API as School API

    User->>App: Email and password
    App->>API: Log in
    API-->>User: Verification code by email
    User->>App: Verification code
    App->>API: Verify code
    API-->>App: Access and refresh tokens
    App-->>User: Session cookies
    User->>App: Open dashboard
    App->>App: requireRole()
    App-->>User: Student or staff workspace
```

- **Access:** [`requireRole()`](lib/session.ts) runs on the server before a dashboard is shown. With demo mode off, visitors without a session go to sign in, or see "session expired" if they were signed in before.
- **Refresh:** when a request returns 401, [`clientFetch`](lib/api/client-fetch.ts) refreshes the token once and tries again.
- **Permissions:** roles are read from cookies, which only decide which screens to show. The API must check permissions on every request.

### How a page is built

```mermaid
flowchart TD
    Route["app/<br/>route, role check, first data"] --> View["views/<br/>whole page and its state"]
    View --> Components["components/<br/>sections, dialogs, controls"]
    View --> Data["data/<br/>sample data"]
    Components --> Lib["lib/<br/>API calls and helpers"]
```

Each dashboard has a coordinator in `views/Dashboard` that holds the state and picks the section to show. The staff page opens one of two:

- **Officer:** reviews submissions for one unit.
- **Admin:** manages every unit, the students, the audit log and the clearance builder.

## Project structure

```text
app/              Routes, API routes and error screens
  (landing)/      Landing page
  (dashboard)/    Student and staff dashboards
  api/auth/       Sign in, registration and sessions
  api/proxy/      Passes requests to the school's API
  auth/           School sign in and registration
components/
  dashboard/      Student, officer and admin sections
  shared/         Headers, footers and form controls
  system/         401, 403, 404 and 500 screens
views/            Whole pages and dashboard coordinators
lib/              Sessions, API client and helpers
  api/            One file per API area
data/             School list and sample data
emails/           Email templates, previews and build script
public/images/    Images
showcase/         Screens used in this README
types/            Shared types
proxy.ts          School subdomain routing
```

## API status

| Area | Status |
| --- | --- |
| Sign in, verification code, sessions | API calls in place |
| Student profile, password change, document upload | API calls in place, with demo fallbacks |
| Student clearances, timeline and notifications | Sample data |
| Officer and admin workspaces, clearance builder | Sample data; changes are not saved |
| Staff and student invites | Waiting for the API. Connect in [`lib/invites.ts`](lib/invites.ts) |
| Password reset by emailed link | Waiting for the API. Connect in [`lib/passwordReset.ts`](lib/passwordReset.ts) |
| School directory | Waiting for the API. Empty in production. Connect in [`lib/schools.ts`](lib/schools.ts) |
| Emails | Templates ready for the backend. See [`emails/README.md`](emails/README.md) |

## Contributing

1. Branch from `main`, using `feat/…` or `fix/…`.
2. Run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
3. Open a pull request into `main`. CI runs the same three checks.

This project uses Next.js 16, which differs from earlier versions. Check the guides in `node_modules/next/dist/docs/` before changing framework code.
