# Krypton Web

Angular frontend for **Krypton**, a workout tracking app. Talks to the ASP.NET Core API in the sibling repo [`KryptonApi-EFCore`](../KryptonApi-EFCore) — see that repo's `KRYPTON.md` for the full product spec.

This app currently covers: register/login, browsing workouts, and running a full live workout session (start → log sets → view previous performance → swap an exercise → complete or abandon). Programs, admin tooling, and progress/history screens aren't built yet.

## Running locally

Requires the API running locally first (`KryptonApi-EFCore`, `dotnet run`, defaults to `https://localhost:7037`).

```bash
npm install
npm start
```

Opens on `http://localhost:4200`. In dev mode the app talks to the local API (`src/environments/environment.development.ts`); a production build (`npm run build`) talks to the hosted API at `https://krypton.runasp.net` (`src/environments/environment.ts`).

If the local API rejects every request with a CORS error, check that `http://localhost:4200` is listed under `Cors:AllowedOrigins` in the API's `appsettings.Development.json`.

## Project structure

```
src/app/
  core/       # services, models, auth guard/interceptor — app-wide concerns
  shared/ui/  # reusable presentational components (card, button, badge, status pill, form field, ...)
  features/   # one folder per page: auth/, workouts/, sessions/
```

See `CLAUDE.md` for the conventions this project follows (component patterns, error handling, design tokens).

## Building for production

```bash
npm run build
```

Output goes to `dist/krypton-web`. Deployment target/mechanism (static hosting, e.g. Netlify/InfinityFree) is not yet set up.
