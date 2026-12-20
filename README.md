# Barrile Family Tree — Mom's Side

Interactive family tree for the Barrile family of Pietraperzia, Sicily, Italy.

Living people are shown by name and relationship only. Public suggestions stay in a pending review queue and do not change the live tree until they are approved.

## Run

```bash
npm install
ADMIN_PASSCODE=... PORT=3000 npm start
```

The admin passcode is read from the `ADMIN_PASSCODE` environment variable. It is not stored in source. Admin routes stay locked until that secret is set. A successful admin sign-in sets an HttpOnly session cookie.

SQLite data lives in `data/barrile.sqlite` and is created on first start.

## Render and GitHub persistence

Render Free uses an ephemeral filesystem, so local SQLite files are wiped on spin-down or redeploy. Set both `GITHUB_DATA_TOKEN` and `GITHUB_DATA_REPO` (`owner/name`) to store the persistent snapshot in GitHub. Optional settings are `GITHUB_DATA_BRANCH` (default `main`) and `GITHUB_DATA_PATH` (default `data/barrile-state.json`).

When those two variables are unset, the app keeps using local SQLite only.

```bash
npm test
```
