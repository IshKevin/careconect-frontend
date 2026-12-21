# CareConnect Frontend

## IsanoMed repository mapping

This repository is the active implementation for the `isanomed-web` application described in the project specification. It contains the patient, doctor, nurse, pharmacy, laboratory, facility, and administration interfaces.

New shared web code belongs under `src/shared`. Patient-facing feature code belongs under `src/features` or `src/portals/patient`; role-specific portal code belongs under `src/portals`. Existing Next.js routes under `src/app` remain in place and should be migrated gradually rather than duplicated.