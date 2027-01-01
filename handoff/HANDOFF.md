# ClearUs frontend handoff

1 January 2027. Repo: `ClearUs/clearus-frontend` (public). Next.js, hosted on Vercel.

## Where things stand

- All frontend work is merged into `main` and `staging`. `prod` still has the older code.
- The staging build works at its Vercel address. `staging.clearus.tech` has no DNS record yet.
- The live site already runs the new code, because `main` was still Vercel's production branch when the PRs merged. It is in demo mode, with sample data.
- Signed-in screens pass their tests against a local copy of the API. **They have not been tested with real staging accounts.** Vheed is doing that test.

## Move Vercel to the new account

Import the repo fresh. A direct transfer to another person's account needs Vercel's API, and the locked variables on the old project cannot be read back.

1. In the new account: **Add New > Project**, import `ClearUs/clearus-frontend`. No build settings to change.
2. Add the variables below **before** relying on any build. They are built into the site, so redeploy after changing one.
3. **Settings > Environments > Production > Branch Tracking:** set `prod`. First merge `staging` into `prod`, or production will build the older code.
4. Check the new project at its `vercel.app` address.
5. **Domains:** add the domains below. Vercel then shows the DNS record for each one. If it says a domain belongs to another account, add the TXT record it shows, or have the old project release the domain.
6. Put those records in Cloudflare as **DNS only** (grey cloud), replacing the old website records. Leave every API record alone.
7. **Settings > Deployment Protection:** turn off Vercel Authentication if testers without a Vercel login need staging.
8. When all addresses open from the new project, delete the old one. Not before: the live site runs on it.

Vercel's free plan is for personal or non-commercial use only. Use Pro once ClearUs runs as a business.

## Settings for each environment

| Variable | Production (`prod`) | Preview, `staging` branch only |
| --- | --- | --- |
| `NEXT_PUBLIC_APP_DOMAIN` | `clearus.tech` | `staging.clearus.tech` |
| `NEXT_PUBLIC_API_DOMAIN` | `clearus.tech` | `clearus.tech` |
| `NEXT_PUBLIC_API_LABEL` | `api` | `staging-api` |
| `NEXT_PUBLIC_API_BASE_URL` | `https://api.clearus.tech` | `https://staging-api.clearus.tech` |
| `NEXT_PUBLIC_DEMO_MODE` | `true` until staging is tested, then `false` | `false` |
| `VISITOR_ADDRESS_SECRET` | Own random secret, same as the live API's | A different one, same as the staging API's |

- `VISITOR_ADDRESS_SECRET` can wait until the API reads it (issue #58). Create one with `openssl rand -hex 32`. Never commit it or add `NEXT_PUBLIC_` to its name.
- Local development: put the same names in `.env.local`, then `npm install` and `npm run dev`.

## Domains

| Domain | Environment |
| --- | --- |
| `clearus.tech`, `www.clearus.tech` | Production |
| `futo.clearus.tech` | Production |
| `staging.clearus.tech` | Preview, `staging` branch |
| `futo.staging.clearus.tech` | Preview, `staging` branch |

Each new school needs its own subdomain in both, for example `unn.clearus.tech` and `unn.staging.clearus.tech`. Vercel shows the exact record values, and they differ for each project, so do not copy the old ones.

## Releasing

`main` → `staging` → test → `prod`. Open a PR for each step and use **Create a merge commit**.

## Still to do

1. **Test staging with real accounts:** one student, one officer, one admin. Sign-in emails a code, so the tester needs those inboxes.
2. **Then go live:** merge `staging` into `prod`, set `NEXT_PUBLIC_DEMO_MODE=false` for Production, and redeploy.
3. **#59:** domains above, and give the backend the staging address for its email links.
4. **#58:** the API must check the visitor address signature.
5. **#55:** add the "current password" field to the Figma design. The app already has it.
6. **No API endpoint yet:** certificates, deadline extensions, messages to officers.
7. **#67 (high priority, not started):** let admins choose who a clearance applies to in the clearance builder: the unit's own students, chosen departments or the whole school. The issue says the API already accepts this.
8. **#68 (high priority, not started):** let students choose their clearances on the dashboard. It needs designs and new API work first.
9. **Small:** staging shows `futo.clearus.tech` as the school's address, not `futo.staging.clearus.tech`. It is only a label.

## Walkthrough video and screenshots

These are not in the repo, to keep it small. Daniel sends them separately. In the video, a green bar means the live staging site and a brown bar means the local test copy of the API.
