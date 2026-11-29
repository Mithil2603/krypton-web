# Krypton Web — Conventions

Angular frontend for the Krypton fitness API (`../KryptonApi-EFCore`). Read this before making changes so you don't have to be told these rules again.

## Stack

Angular 21, standalone components only (no NgModules), signal-based inputs, functional interceptors/guards, Reactive Forms. Plain CSS, no UI library (Material, Tailwind, etc.) — don't introduce one unless explicitly asked.

## Folder structure

```
src/app/
  core/           # app-wide, singleton stuff — not feature-specific
    models/       # TypeScript interfaces mirroring backend DTOs exactly
    services/     # one service per backend controller area (AuthService, WorkoutService, SessionService)
    guards/       # route guards (authGuard)
    interceptors/ # HTTP interceptors (authInterceptor)
    utils/        # small pure helpers (extractErrorMessage)
  shared/ui/      # reusable presentational components — see below
  features/       # one folder per route/page, grouped by domain (auth/, workouts/, sessions/)
```

## Component authoring rules

- **Always use `inject()`, never constructor-parameter-property injection.** Class field initializers run before constructor parameter properties are assigned, so `readonly form = this.fb.group(...)` with `fb` as a constructor param throws `used before its initialization`. Use `private readonly fb = inject(FormBuilder);` as a class field instead. This isn't a style preference — the parameter-property version is a real runtime bug.
- **Use signal inputs** (`input()`, `input.required()`, `output()`) instead of `@Input()`/`@Output()` decorators.
- **Feature component templates must stay thin.** Before writing `.card`, `.field`, or a bare `<button>` in a feature template, check `shared/ui/` first — compose existing components (`app-card`, `app-button`, `app-badge`, `app-status-pill`, `app-form-field`, `app-error-text`, `app-muted-text`) instead of re-writing the markup inline.
- **If the same visual pattern appears in 2+ feature templates, extract it into `shared/ui/`** and export it from `shared/ui/index.ts`. Don't let duplicated markup accumulate across features.
- Keep feature `.ts` files focused on page logic (loading state, form wiring, calling services) — not markup structure.

## Models and the backend contract

- `core/models/*.ts` interfaces must mirror the backend's DTOs **exactly** — same field names, same nullability. The backend serializes with `camelCase` property names and enums as their raw C# member names (e.g. `"InProgress"`, not `"inProgress"`), via `JsonStringEnumConverter`. If a backend DTO changes, update the matching model here in the same change.
- Backend repo: `../KryptonApi-EFCore`. Its `KRYPTON.md` is the product/API spec.

## Error handling

Every HTTP call's `error` callback should run its body through `extractErrorMessage(err)` (`core/utils/error.util.ts`) rather than reading `err.error` directly. The backend returns two different shapes depending on failure type: a `ProblemDetails` object (`{ title, status }`) for thrown `AppException`s, or a raw FluentValidation `ValidationFailure[]` array (`{ errorMessage, ... }[]`) for input validation failures. The util already handles both — don't bypass it.

## Auth

JWT is stored in `localStorage` (`AuthService`), attached to every request via the functional `authInterceptor`, and routes are protected with the functional `authGuard`. Don't add a second token-storage mechanism or a class-based guard/interceptor.

## Design system

Dark theme, lime-green accent, pill-shaped buttons/badges, `Space Grotesk` for headings and numbers, `Inter` for body text — tokens live as CSS custom properties at the top of `src/styles.css` (`--color-*`, `--radius-*`, `--font-*`). Never hardcode a hex color or font name in a component — use the existing CSS classes (`.card`, `.badge`, `.status-pill`, etc.) or custom properties so a future palette/token change stays centralized.

## Environments

`environment.development.ts` points at the local API (`https://localhost:7037/api`); `environment.ts` (production build) points at the hosted API (`https://krypton.runasp.net/api`). The backend's CORS allowlist (`Cors:AllowedOrigins` in its `appsettings.*.json`) must include wherever this frontend actually runs from — if you add a new deployed origin for this app, that's a backend config change too, not just a frontend one.
