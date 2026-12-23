# IsanoMed patient web

IsanoMed patient web is one of IsanoMed's web portals (section 2.2 of `system-documents/ProjectManagement.md`).
It is served at `app.isanomed.org` and calls the core API in `careconect-bn` (`api.isanomed.org`).

**Who it is for:** patients and sponsors. Patients mainly use the mobile app (`isanomed-mobile`); new patient features are built there, and these web pages are kept as a secondary way in. Sponsors use only this portal.

**Pages:** `/patient`, `/sponsor`, registration, the emergency-contact confirmation page, help & support and notifications.

## The IsanoMed portals

| Address | Repository | For |
|---|---|---|
| `app.isanomed.org` | `careconect-frontend` | Patients (secondary to the mobile app `isanomed-mobile`) and sponsors |
| `clinical.isanomed.org` | `isanomed-clinical-portal` | Doctors, nurses and emergency responders; admins for case oversight |
| `facility.isanomed.org` | `isanomed-facility-portal` | Facility, pharmacy and laboratory staff, and clinicians who are facility members |
| `admin.isanomed.org` | `isanomed-admin-portal` | Platform administrators |
| `data.isanomed.org` | `isanomed-data-portal` | Data engineers and analysts |
| `api.isanomed.org` | `careconect-bn` | Core backend API |

The web portals share their code: `src/lib/portal.ts` is the only file that differs, and says which portal
a build is. A change to shared code (components, hooks, `src/lib`, `src/types`) should be made in every
portal that has the file. Pages that belong to another portal open there, and an account that cannot use
this portal is sent to its own. Each address keeps its own sign-in.

## Run it

```bash
cp .env.example .env.local     # set NEXT_PUBLIC_API_BASE_URL and, in deployments, the portal addresses
npm ci
npm run dev                    # http://localhost:3001
```

Or with Docker: `docker compose up --build` (http://localhost:3001). `NEXT_PUBLIC_*` values are compiled into
the bundle, so rebuild when they change.

Checks: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and `npm run contracts:check` (needs
`isanomed-contracts` checked out next to this repository).
