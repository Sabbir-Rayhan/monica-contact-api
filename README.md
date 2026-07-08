# Monica Contact API — Favorite & Notes Feature

This is a submission for the Envobyte Backend Intern Assignment. Monica CRM is
built with Laravel/PHP, but this submission was implemented in **Node.js,
Express, TypeScript, PostgreSQL and Prisma**, per Envobyte's update allowing
an alternative backend stack. It re-implements the required `Contact`
feature scope (favorite/notes fields, endpoints, filtering, stats, tests)
as a standalone service rather than modifying Monica's PHP codebase.

## Tech Stack

- Node.js + Express
- TypeScript
- PostgreSQL
- Prisma ORM
- Jest + Supertest (testing)

## Setup Instructions

1. Clone this repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy `.env.example` to `.env` and set your PostgreSQL connection string:
   ```bash
   cp .env.example .env
   ```
4. Run the database migration:
   ```bash
   npx prisma migrate dev
   ```
5. Seed the database with test data:
   ```bash
   npm run prisma:seed
   ```
   This prints a `user id` — use it in the `x-user-id` header shown below.
6. Start the dev server:
   ```bash
   npm run dev
   ```
   The API runs at `http://localhost:3000`.
7. Run the tests (uses the same database configured in `.env`):
   ```bash
   npm test
   ```

## Authentication (Assumption)

Monica normally authenticates via session/Sanctum tokens. Since building a
full auth system was out of scope for this assignment, every request must
include a simple header identifying the user:

```
x-user-id: 1
```

The middleware in `src/middleware/auth.ts` looks up that user and scopes
all contact queries to their account. In a real production app this would
be replaced by JWT or session-based authentication.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/contacts` | List contacts (supports `favorite`, `search`, `page`, `per_page`, `sort_by`, `sort_dir`) |
| GET | `/api/contacts/favorites` | List favorite contacts only |
| GET | `/api/contacts/:id` | Get a single contact (includes `is_favorite`, `personal_note`) |
| POST | `/api/contacts/:id/favorite` | Mark a contact as favorite |
| DELETE | `/api/contacts/:id/favorite` | Remove favorite status |
| PATCH | `/api/contacts/:id/favorite` | Toggle favorite status |
| PUT | `/api/contacts/:id/note` | Update a contact's personal note |
| GET | `/api/contacts/stats` | Return favorite/notes statistics for the logged-in user's account |

All responses use a consistent envelope:
```json
{ "data": { ... } }
```
or, for list endpoints:
```json
{ "data": [ ... ], "meta": { "current_page": 1, "per_page": 15, "total": 3, "last_page": 1 } }
```

## Implementation Approach

- **Database**: A `Contact` model was created with `isFavorite` (boolean,
  default false) and `personalNote` (nullable text), matching the
  assignment's required fields. `Account` and `User` models were added
  to mirror how Monica scopes data by account/user.
- **Shared query logic**: Both `GET /api/contacts` and
  `GET /api/contacts/favorites` call the same `listContacts()` function in
  `src/services/contact.service.ts`, so filtering, search, sorting and
  pagination logic is written once and reused (per Part 4's requirement
  not to duplicate query logic).
- **Statistics**: `getContactStats()` uses three targeted `COUNT` queries
  scoped to the account, instead of loading all contacts into memory.
- **Consistent responses**: `src/utils/response.ts` provides `ok()` and
  `fail()` helpers used by every controller, so response shape stays
  consistent across the API.

## Assumptions

- Authentication is simplified to an `x-user-id` header (see above),
  since building full auth was out of scope for the assignment's intent.
- `personal_note` accepts `null` to allow clearing a note.
- Search matches on `firstName` or `lastName`, case-insensitively.

## Limitations / Trade-offs

- No rate limiting or request validation library (e.g. Zod/Joi) was
  added; validation is done manually and kept minimal.
- The `Contact` model only includes fields relevant to this assignment,
  not Monica's full contact schema (addresses, activities, reminders, etc.).
- Tests run against a real PostgreSQL database rather than mocks, so a
  `DATABASE_URL` must be configured before running `npm test`.

## Estimated Time Spent

Approximately 5 hours, including project setup, schema design, endpoint
implementation, testing, and documentation.
