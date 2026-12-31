# ClearUs

ClearUs takes a university's clearance process online. Students upload their documents once and follow each step to a final sign off. Officers review submissions, and the Registry sets up the process and tracks it across every unit.

This repository is the web frontend: the public site, sign in, the student and staff dashboards, and the email templates.

![ClearUs overview: student, registry admin and mobile screens](showcase/clearus-01-overview.jpg)

**Contents:** [Showcase](#showcase) · [Getting started](#getting-started) · [Architecture](#architecture) · [Project structure](#project-structure) · [API status](#api-status) · [Contributing](#contributing)

## Showcase

200 screens and states, all with sample data. Open a section to see every screen in it.

### Public pages

![Landing page, school directory, request a school and select university](showcase/clearus-02-public-pages.jpg)

### Students

<details>
<summary><strong>Sign in and registration · 29 screens</strong></summary>

![Student sign in, registration by school email or matric number, password reset and invite](showcase/clearus-03-student-sign-in.jpg)

</details>

<details>
<summary><strong>Student portal · 53 screens</strong></summary>

![Student dashboard, clearances, certificate, document vault, timeline, notifications, profile and every state](showcase/clearus-04-student-portal.jpg)

</details>

### Staff

<details>
<summary><strong>Sign in · 16 screens</strong></summary>

![Staff sign in, two-step code, password reset and invite](showcase/clearus-05-staff-sign-in.jpg)

</details>

<details>
<summary><strong>Officer workspace · 26 screens</strong></summary>

![Officer dashboard, clearance queue and submission review](showcase/clearus-06-staff-officer.jpg)

</details>

<details>
<summary><strong>Registry admin workspace · 35 screens</strong></summary>

![Admin dashboard, units, students and audit log](showcase/clearus-07-staff-admin.jpg)

</details>

<details>
<summary><strong>Clearance builder · 14 screens</strong></summary>

![Creating, editing and publishing clearances](showcase/clearus-08-clearance-builder.jpg)

</details>

### System screens

![Session expired, no access, not found, server error, unregistered school and expired invite](showcase/clearus-09-system-screens.jpg)

### Emails

<details>
<summary><strong>Email templates · 10 screens</strong></summary>

![Email templates on desktop and mobile](showcase/clearus-10-emails.jpg)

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
| Select university | `/auth` |
| Student sign in | `/auth/DEMO` |
| Student registration | `/auth/DEMO/register` |
| Staff sign in | `/auth/DEMO/staff` |
| Student dashboard | `/student/DEMO` |
| Bursary officer | `/staff/DEMO` |
| Department officer | `/staff/DEMO?as=department` |
| Registry admin | `/staff/DEMO?as=admin` |
| Staff invite | `/staff/DEMO/set-password` |
| Student invite | `/student/DEMO/set-password` |

Other school codes work too, such as `FUTO` or `UNILAG`. To register as the sample student, use matric number `2021/104928` and any code except `000000`.

Add `?state=` to an address to open a state directly. These work in demo mode:

| Address | States |
| --- | --- |
| `/student/DEMO` | `not-started`, `in-review`, `returned`, `hold`, `cleared`, `not-open`, `closing`, `closed`, `loading`, `offline`, `timeout` |
| `/staff/DEMO` | `loading`, `error`, `empty`, `401`, `403`, `500` |
| `/auth/DEMO`, `/auth/DEMO/staff` | `wrong`, `locked`, `code`, `code-wrong`, `code-expired`, `sent` |
| `/auth/DEMO/register` | `complete`, `email-taken`, `matric-taken` |
| Either invite | `expired` |

### Environment variables

Put these in `.env.local`. All are optional in development.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_APP_DOMAIN` | Main domain, such as `clearus.tech`. Turns on school subdomains. |
| `NEXT_PUBLIC_API_DOMAIN` | API domain. Each school's API is at `<school>-<label>.<domain>`. |
| `NEXT_PUBLIC_API_LABEL` | API label, `api` by default. Set to `staging-api` on staging, for `futo-staging-api.clearus.tech`. |
| `NEXT_PUBLIC_DEMO_MODE` | `false` turns demo mode off, so the site uses the real API. On by default. |
| `VISITOR_ADDRESS_SECRET` | Secret shared with the API, for signing the visitor's address. Server only: never add `NEXT_PUBLIC_`. Without it, no address is sent. See [Visitor address](#visitor-address). |
| `NEXT_PUBLIC_API_BASE_URL` | API address to use when no school is known. |
| `NEXT_PUBLIC_DEV_MODE` | `true` or `false` to force simulated responses on or off. Has no effect while demo mode is on. |

### Demo mode

> [!WARNING]
> `TEMPORARY_PRESENTATION_DEMO_MODE` in [`lib/mode.ts`](lib/mode.ts) is on unless `NEXT_PUBLIC_DEMO_MODE` is `false`. It opens the dashboards without signing in, in production too. Turn it off before real users sign in.

### Deployments

| Branch | Site | Demo mode | API |
| --- | --- | --- | --- |
| `prod` | `clearus.tech` | Set by the team | `api` label |
| `staging` | `staging.clearus.tech` | Off | `staging-api` label |
| `main` | None. Pull requests merge here | | |

The staging branch needs its own values in Vercel, set for that branch only:

```bash
NEXT_PUBLIC_APP_DOMAIN=staging.clearus.tech
NEXT_PUBLIC_API_DOMAIN=clearus.tech
NEXT_PUBLIC_API_LABEL=staging-api
NEXT_PUBLIC_API_BASE_URL=https://staging-api.clearus.tech
NEXT_PUBLIC_DEMO_MODE=false
```

Schools have their own subdomain, so Vercel needs `staging.clearus.tech` and `*.staging.clearus.tech` on the `staging` branch. These values are built into the site: redeploy after changing one. Search engines are kept off every site except `clearus.tech`.

**To release:** open a pull request from `main` into `staging` and test it there. Then open one from `staging` into `prod`. Merge both with a merge commit, so the branches keep the same history.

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
| `futo.clearus.tech/auth/staff` | `/auth/futo/staff` |
| `futo.clearus.tech/auth/register` | `/auth/futo/register` |
| `futo.clearus.tech/set-password` | `/student/futo/set-password` |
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

    User->>App: Email or matric number, and password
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

Students sign in at `/auth/[code]` and staff at `/auth/[code]/staff`. Both use the same steps and components.

### Links from emails

On a school's subdomain these addresses open one thing. Someone who has to sign in first is taken there afterwards.

| Address | Opens |
| --- | --- |
| `/clearances/{session_id}` | A student's own clearance |
| `/clearances/{session_id}/steps/{step_id}` | One step of it |
| `/staff/clearances/{session_id}` | A student's clearance, for the officer or admin |
| `/staff/clearances/{session_id}/steps/{step_id}` | One step of it |
| `/staff/units/{unit_id}` | A unit, for admins |

### Visitor address

The API sees this app's address, not the visitor's. With `VISITOR_ADDRESS_SECRET` set, each request made for a visitor carries:

| Header | Value |
| --- | --- |
| `X-Visitor-Address` | The visitor's IPv4 or IPv6 address |
| `X-Visitor-Timestamp` | Unix time in seconds |
| `X-Visitor-Signature` | HMAC-SHA256 of `{timestamp}.{address}` with the secret, in hex |

The API should use the address only when the signature matches and the timestamp is a few minutes old at most. The address comes from `x-real-ip`, which Vercel sets. Do not set the secret on a host that lets visitors send that header themselves.

### Getting an account

```mermaid
flowchart LR
    Email["School email"] --> Code["Emailed code"] --> Details["Details"] --> Pass["Password"] --> Ready(["Account ready"])
    Matric["Matric number"] --> Record["School record"] --> Pass2["Password"] --> Code2["Emailed code"] --> Ready
    Invite["Invite link"] --> Pass3["Password"] --> Code3["Emailed code"] --> Dash(["Dashboard"])
```

- **Registration:** students choose school email or matric number. The diagram shows the designed order. With demo mode off, the emailed code always comes last, because the API only sends it once the account exists.
- **Invites:** staff set a password from the link in their email, then sign in. Students added by the school register, unless demo mode is on.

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
  auth/           Select university, sign in, registration, password reset
components/
  auth/           Sign in and registration steps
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
| Sign in, verification code, renewal, sign out | Connected |
| Registration by school email | Connected. The API emails the code after the account exists, so with demo mode off it comes last, and the form also asks for a matric number |
| Registration by matric number | Connected. The API does not return the student's name or department, so they type them in |
| Student portal | Connected: clearances, steps, uploads, vault, search, notifications, phone, email and password |
| Officer workspace | Connected: dashboard, queue, reviews, processes, students, reminders, activity and settings |
| Admin workspace | Connected: dashboard, queue, units, officers, students, list upload, invitations and audit log |
| Clearance builder | Connected. The API has no drafts or versions of a published clearance, so publishing saves straight away. Once students begin a clearance only new steps can be added |
| Invites | Connected for staff and students, in [`lib/invites.ts`](lib/invites.ts). Links need `uid` and `token`. Only a Registry admin can send a new link |
| Password reset | Connected with an emailed 6-digit code. The emailed link in the design only works in demo mode |
| School directory | Connected, in [`lib/schools.ts`](lib/schools.ts). A school also needs an entry in [`data/institution.tsx`](data/institution.tsx) before its pages open |
| Not in the API yet | Certificates, messages to officers, deadline extensions, school requests, sign-out of other devices |
| Emails | Templates ready for the backend. See [`emails/README.md`](emails/README.md) |

## Contributing

1. Branch from `main`, using `feat/…` or `fix/…`.
2. Run `npm run lint`, `npx tsc --noEmit` and `npm run build`.
3. Open a pull request into `main`. CI runs the same three checks.

This project uses Next.js 16, which differs from earlier versions. Check the guides in `node_modules/next/dist/docs/` before changing framework code.
