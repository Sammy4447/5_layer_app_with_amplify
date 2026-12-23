# MCU Tracker (5_layer_app_with_amplify)

A practice full-stack app built on the new AWS Amplify (Gen 3). Users sign up, mark the Marvel Cinematic Universe movies and series they have watched, rate them, and track their progress in release order or timeline order.

## Deployed environments

| Environment | URL | Purpose |
|---|---|---|
| Production | https://5-layer-app-with-amplify.amplify.app/ | The live app |
| Staging (preview) | https://preview-dnkx--5-layer-app-with-amplify.amplify.app/ | Testing before a production release |

Each environment has its own database and its own user accounts. An account created on staging does not exist in production.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Hosting | AWS Amplify hosting |
| Auth | Amplify managed auth (email and password, email verification, password reset) |
| Data API | Amplify Data API, generated from the database schema |
| Database | Amplify managed PostgreSQL, with row level security |

The database schema and seed data are in [`migrations/`](migrations/). The app and auth configuration is in [`amplify.jsonc`](amplify.jsonc).

Fan project for practice. Not affiliated with Marvel or Disney.
