# مهامي · Todo

A task front end for the **[RepoTODOs](https://github.com/mostafaa963/RepoTODOs)** API (ASP.NET Core, CQRS + MediatR, EF Core).

React 19 + TypeScript, no UI framework, no task data of its own: every read and write goes through the API.

- **Live site:** https://mostafaa963.github.io/todo-app/
- **This repo:** https://github.com/mostafaa963/todo-app

## First run: point it at the API

GitHub Pages serves static files only, so the site cannot know where your API lives. On first load it asks for the base URL, saves it in `localStorage`, and connects. You can also pass it in the link:

```
https://mostafaa963.github.io/todo-app/?api=http://localhost:5003
```

### Local development (no CORS setup needed)

```bash
# terminal 1 - the API, from the RepoTODOs repo
dotnet run --project API        # http://localhost:5003

# terminal 2 - this app
npm install
npm run dev                     # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:5003` (`server.proxy` in `vite.config.ts`), so the browser only ever talks to one origin. Point the proxy somewhere else with `VITE_API_PROXY_TARGET`.

### Talking to the API from the deployed site

A browser on `mostafaa963.github.io` calling `http://localhost:5003` is a cross-origin request, and the API currently sends no CORS headers, so the request is blocked before it leaves the browser. Add this to `Program.cs` in the API:

```csharp
builder.Services.AddCors(o => o.AddPolicy("web", p => p
    .WithOrigins("https://mostafaa963.github.io")
    .AllowAnyHeader()
    .AllowAnyMethod()));

// after var app = builder.Build();
app.UseCors("web");
```

With that in place the deployed page can use the API running on your machine. (Chrome also requires the API to answer the private-network preflight; if it still refuses, run the app locally with `npm run dev` and the proxy.)

## API contract

Read from `API/Controllers/TodosController.cs` and the command/DTO types, not from a README:

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| `GET` | `/api/Todos` | — | `200` `TodoDto[]` |
| `GET` | `/api/Todos/{id}` | — | `200` `TodoDto` / `404` |
| `POST` | `/api/Todos` | `{ title, description }` | `201` `TodoDto` |
| `PUT` | `/api/Todos/{id}` | `{ title, description, isCompleted }` | `204` / `404` |
| `DELETE` | `/api/Todos/{id}` | — | `204` / `404` |

`TodoDto` is `{ id, title, description, isCompleted, createdAt, completedAt }`. `CreateTodoCommandValidator` requires a title of at most 100 characters, and the composer enforces the same limit.

`PUT` replaces the whole entity, so every update sends `title`, `description` and `isCompleted` together rather than a partial patch.

## Architecture

```
src/
  domain/      pure model + selectors (filter, Arabic-aware search, sort, stats)  - unit tested
  data/        typed API client, error taxonomy, base-URL resolution             - unit tested
  state/       reducer + useTodos hook: load, optimistic mutations, rollback      - reducer tested
  components/  presentational components, one concern each
  i18n/        Arabic/English dictionaries + provider (switches lang and dir)
  hooks/       theme, hotkeys, URL-backed view state
  lib/         formatting helpers
```

- **The server owns the data.** `useTodos` loads once per base URL, then mutates optimistically: a toggle or edit renders immediately and rolls back to the previous value if the request fails, with an error toast saying so. Nothing is cached between sessions.
- **Every response is checked.** The client maps failures into `config | network | http | parse` so the UI can explain what went wrong instead of showing an empty list.
- **Request races are handled.** Each load bumps a request id and aborts the previous one; a stale response can never overwrite a newer one.
- **View state lives in the URL.** Filter, search and sort are query parameters, so a view can be reloaded, linked or bookmarked.
- **i18n is first-class.** Arabic (RTL) and English (LTR) with `dir` switching on `<html>`, logical CSS properties throughout, and `Intl` formatting per language.
- **Accessibility.** Native checkbox semantics, labelled controls, `aria-live` announcements, visible focus rings, keyboard shortcuts (`n`, `/`, `Esc`), a skip link, and `prefers-reduced-motion` support.
- **No UI kit.** Design tokens in `styles/tokens.css`. Warm paper ground (`#f6f2ea`), charcoal ink (`#1b1917`) and a single clay accent (`#9a3f22`) used only for the primary action, the progress fill and the focus ring; hairline rules instead of drop shadows; a circular checkbox; tabular numerals throughout. Dark theme is a warm charcoal, not a blue-black, and the initial theme follows `prefers-color-scheme`.
- **Editorial layout.** A wide task board plus a sticky rail carrying progress, counts and the API address; below 900px the rail collapses into a one-line progress strip and the board takes the full width.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with the API proxy |
| `npm run build` | Type-check, then build to `dist/` |
| `npm run preview` | Serve the built output |
| `npm test` | 54 unit and component tests (Vitest + Testing Library) |
| `npm run typecheck` | `tsc --noEmit` under `strict`, `noUncheckedIndexedAccess` and `verbatimModuleSyntax` |

## Tests

- `domain/todo.test.ts` — draft validation, the 100-character limit, full-entity update bodies, completion timestamps.
- `domain/filters.test.ts` — Arabic folding (diacritics, alef/ya/ta-marbuta), search over title and notes, filters, sorting, combined selection, stats.
- `data/todoApi.test.ts` — every endpoint's URL, method and body; error mapping for `500`, network failure and unexpected payloads; base-URL normalisation.
- `state/todosReducer.test.ts` — load lifecycle, append/replace/remove, pending tracking.
- `components/Composer.test.tsx` — trimmed submit, failed save keeps the text, over-limit title blocked, notes are sent.
- `components/TodoItem.test.tsx` — rendering, checkbox toggle, edit and save, Escape cancels, delete.

## Limits worth knowing

- The API has no pagination or server-side search, so filtering, search and sort run over the full list the API returns. That is fine for hundreds of tasks; a server query would be the next step at a larger scale.
- Undo after a delete re-creates the task with `POST`, so it comes back with a new `id` (and a fresh `createdAt`). The API has no restore endpoint.
- There is no offline mode by design: a stale local copy of someone's tasks is worse than an honest "cannot reach the API" state.
