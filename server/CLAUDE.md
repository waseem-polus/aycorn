# Aycorn Backend — Agent Instructions

Loaded when working in `server/`. Read alongside the root [`CLAUDE.md`](../CLAUDE.md) (cross-cutting rules, the Bulk Actions contract).

---

## Running & Reseeding the App

There is **no live-reload** (no `air`, no watcher). The server is run as a plain:

```
cd server && go run ./cmd/web
```

Implications an agent must account for:

- **Backend changes do not take effect until the server is restarted.** After editing any Go file, the running process is still the old binary. If you (or the user) have a server running, it must be manually killed and re-run. Verifying a new endpoint against a still-running old process returns `404`/`405` — that's a stale binary, not a routing bug.
- **`:8000` gets held by stale processes.** A previous `go run` leaves a `cmd/web`-built binary bound to `:8000`; a fresh run then fails to bind but the old one keeps serving old code (and possibly an old `app.db`). When something behaves like old code, check `lsof -nP -i :8000` before debugging further.
- **`app.db` is not committed to git.** The server auto-creates and migrates it via goose on startup. Its path is controlled by `$AYCORN_DB`; if unset, the binary uses `<os.UserConfigDir()>/aycorn/app.db` (e.g. `~/Library/Application Support/aycorn/app.db` on macOS). `make dev` sets `AYCORN_DB=./app.db` so the dev DB stays at `server/app.db` and never touches an installed binary's DB. To reset the dev DB to a clean state:
  ```
  cd server
  rm -f app.db
  AYCORN_DB=./app.db go run ./cmd/web   # goose creates all tables automatically
  ```
  (or just `make dev`, which sets `AYCORN_DB` for you).
- **Schema changes go through migration files**, not `schema.sql` directly. See [`server/assets/queries/CLAUDE.md`](../assets/queries/CLAUDE.md) for the full migration workflow.
- **`placeholder.sql` is seed data** for development. After a DB reset, load it manually if needed:
  ```
  sqlite3 app.db < assets/queries/placeholder.sql
  ```
- **Backups & restore.** The binary snapshots the DB with SQLite `VACUUM INTO` (see [`cmd/web/backup.go`](cmd/web/backup.go)). On startup, `backupBeforeMigrate` snapshots the DB *before* `goose.Up` whenever the on-disk version is behind the embedded migrations — so an upgrade can never silently lose data; a snapshot failure aborts startup. Snapshots land in a `backups/` folder beside the DB (so `make dev` → `server/backups/`), rotated to the newest `AYCORN_BACKUP_KEEP` (default 10, `0` = keep all). Manual subcommands: `aycorn backup [dest]` and `aycorn restore <src>` (`restore` integrity-checks the snapshot, snapshots the current DB first, then swaps the file in; refuses if an `aycorn` process is detected). `make backup` / `make restore SRC=...` are dev-DB wrappers. `server/backups/` is gitignored.

---

## Backend Architecture (Go)

Strict three-layer separation:

```
Handler → Service → Repository
```

- **Handlers** handle HTTP — parse requests, call services, write responses. No business logic, no SQL.
- **Services** contain all business logic. No SQL here.
- **Repositories** contain all SQL queries. No business logic here.

### Error handling & logging

- Check errors immediately and bubble them up the call stack. No silent failures.
- Log meaningful errors in the service/handler layer.
- Map known service errors to the right HTTP status in the handler (e.g. an invalid-stage-type error → `400`, not `500`). Reserve `500` for genuinely unexpected failures.

---

## Backend Gotcha: NULL text columns can't scan into `string`

Go's `database/sql` cannot scan a SQL `NULL` into a Go `string` — it errors at runtime (surfaces as a 500 with `converting NULL to string is unsupported`).

Nullable text columns (e.g. `description`) are therefore wrapped in `COALESCE(col, '')` **in the repository's column list**, not handled with `sql.NullString` in the model. Follow that convention for any new query over a nullable text column. Grep existing repos for `COALESCE(` for the pattern.

---

## Database (SQLite)

**Driver:** `modernc.org/sqlite` (registered as `"sqlite"`), a pure-Go transpilation of SQLite — not `mattn/go-sqlite3`. This is deliberate: it needs no C toolchain to build, on any OS. If you ever reach for `mattn/go-sqlite3`'s DSN pragma syntax (`?_foreign_keys=on`) out of habit, use modernc's instead: `?_pragma=foreign_keys(1)` (repeat `_pragma=` per pragma).

**Migrations:** `server/internal/migrations/sql/` — goose applies these on startup. See [`server/assets/queries/CLAUDE.md`](../assets/queries/CLAUDE.md) for how to add migrations.

`server/assets/queries/schema.sql` is a **human-readable reference only** — keep it in sync with migrations when you change the schema, but it is not loaded by the server.

Schema summary:

```sql
workflow  (id, name, description, timeCreated, timeModified)
stage     (id, workflow→workflow.id ON DELETE CASCADE, name, description,
           color, icon, position,
           type CHECK in ('open','todo','doing','done'),
           timeCreated, timeModified)
project   (id, name, pinned, workflow→workflow.id, timeCreated, timeModified)
checklist (id, project→project.id, name, timeCreated, timeModified, isDefault)
task      (id, checklist→checklist.id, stage→stage.id ON DELETE RESTRICT,
           type→task_type.id,
           name, body, timeCreated, timeModified,
           timePlannedStart, timePlannedEnd, timeCompleted, assignee,
           priority CHECK in ('Urgent','High','Medium','Low'))
task_type_category (id, name, isDefault, sortOrder, timeCreated, timeModified)
task_type (id, name, description, icon, color, isDefault,
           category→task_type_category.id ON DELETE RESTRICT,
           timeCreated, timeModified)
saved_filter     (id, name, definition JSON, timeCreated, timeModified)
saved_filter_pin (filter→saved_filter CASCADE, view→board_view CASCADE, position; UNIQUE(filter, view))
board_view (id, surface, project→project.id ON DELETE CASCADE, name, icon, color,
            type, groupBy, groupOptions JSON, source JSON, position,
            timeCreated, timeModified)
task_activity (id, task→task.id ON DELETE CASCADE, kind, data JSON, body,
               timeCreated, timeModified)
```

`task_activity` is a task's timeline: comments (`kind = 'comment'`, text in `body`) and change events written by triggers (migration 00016). `kind` has no `CHECK`, so a new event kind needs no migration. Event `data` snapshots labels (stage/type/task/link names) at write time so old entries survive renames and deletes. Only comments are editable/deletable through the API (`/api/task-comment/{id}`); events are append-only.

`board_view` is a user-defined view of a board (`surface` 'upcoming' or 'project'; VIEW is an SQL keyword, hence the name). `type` and `groupBy` deliberately have no `CHECK` — `viewService.go`'s `viewTypes` registry validates them, so a new layout or grouping needs no migration. `CreateProject` seeds every new project's default views (List, Board, Month, Week); a board's last view can't be deleted (409). `sort` is an ordered JSON array of `{property, direction}` rules, validated against `viewSortKeys` (no CHECK) and applied on the client within groups/columns. `source` and `saved_filter.definition` share the client's versioned filter-definition JSON (v3 = condition tree only); the server checks only the envelope. Saved filters are pinned per view (migration 00015); duplicating a view copies its pins, and `PUT /api/view/{id}/filters` replaces a view's pinned list in order. Task listings accept a repeated `conditions` param — one tree per view source / quick filter — each ANDed, with depth/node limits applied per tree.

Hierarchy & relationships:
- `workflow → stage` (a workflow owns an ordered list of stages; deleting a workflow cascades to its stages).
- `project → checklist → task`. Tasks belong to a **checklist**, not directly to a project.
- A `project` references one `workflow`. A `task` references one `stage` — that's the task's status. There is no `status` column.
- Every `task_type` is usable on every task in every project — there is no per-project enablement. `project_task_type` is a **deprecated** leftover of that removed feature: no code reads or writes it, and a future migration will drop it. Don't wire anything new to it.

Trigger-enforced invariants (don't reimplement these in app code — rely on them and flag when a change conflicts):
- `timeModified` auto-bumps on every update, and cascades up the chain: `stage → workflow`, `task → checklist → project`, `checklist → project`.
- **Exactly one `open` stage per workflow** — partial unique index `oneOpenStagePerWorkflow`. (This is why bulk stage type/delete exclude `open` via `type <> 'open'`.)
- **One default checklist per project** — trigger-enforced on insert and update.
- `timePlannedEnd` must be set with, and on/after, `timePlannedStart` — trigger raises on violation.
- A task's `timeCompleted` is auto-set when its stage becomes `done` and auto-cleared when it leaves a `done` stage. When seeding a `done`-stage task with an explicit historical `timeCompleted`, that value is preserved (the trigger only fires when `timeCompleted` is NULL on insert). Changing a stage's type into or out of `done` stamps or clears its tasks too (migration 00019). The triggers own the column: `UpdateTask` never writes it.
- `task.stage` FK is `ON DELETE RESTRICT` — a stage with tasks pointing at it cannot be deleted.
- **Activity events are trigger-recorded** (`taskActivity_*` triggers): task insert (`created`), changes to stage, priority, type, assignee, name, planned dates and checklist (`moved`), link insert/delete (`linkAdded`/`linkRemoved`, on both tasks), and a subtask entering a `done` stage (`subtaskClosed`, on its parents). This covers every write path, single and bulk — never insert events from Go. The body is deliberately untracked (interval autosave). A new tracked column = a new trigger guarded by `WHEN OLD.x IS NOT NEW.x`. When a task delete cascades to its links, the `linkRemoved` trigger's `EXISTS` guard skips the task being deleted; keep that guard in any trigger that can fire during a cascade.

Migration notes:
- `body` is a JSON array (Plate.js document format).
- Workflows/stages are fully implemented (custom workflows no longer need a migration). Task types are a first-class table since migration 00003, so `task.type` is an FK, not a `CHECK`. The remaining hardcoded `CHECK` constraints are **`task.priority`** and **`stage.type`** — changing those allowed values still requires a **schema migration**. Flag this whenever a feature touches them.
