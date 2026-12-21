-- +goose Up
-- Repair the `project` table definition on databases where 00009 and 00010 ran
-- in the same goose run (every fresh install and every upgrade across them).
--
-- 00009 edited the stored CREATE TABLE text via writable_schema but did not
-- reload the connection's parsed schema, so 00010's ALTER TABLE ADD COLUMNs
-- were spliced in at a stale text offset, inside the `archived` definition:
--
--   archived INTEGER , icon  TEXT NOT NULL DEFAULT 'folder'NOT NULL DEFAULT 0 CHECK(archived IN (0, 1)),
--
-- That leaves `archived` nullable with no default, so every project created
-- since gets archived = NULL (which the Go model can't scan into a bool), and
-- `icon` picks up the later DEFAULT 0. 00009 now uses writable_schema = RESET,
-- so new databases come out right; this fixes the ones already migrated. On a
-- healthy database the fragment below isn't present and nothing changes.

-- 1. Data first, while the schema still allows it.
UPDATE project SET archived = 0 WHERE archived IS NULL;
-- '0' is never a real icon name: it only comes from the corrupted DEFAULT 0.
UPDATE project SET icon = 'folder' WHERE icon = '0';

-- 2. Restore the column definitions. Column count and order are unchanged
--    (folder, archived, icon, color), so stored rows still line up.
PRAGMA writable_schema = ON;
UPDATE sqlite_master
   SET sql = replace(
       sql,
       'archived INTEGER , icon  TEXT NOT NULL DEFAULT ''folder''NOT NULL DEFAULT 0 CHECK(archived IN (0, 1)),',
       'archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0, 1)), icon  TEXT NOT NULL DEFAULT ''folder'','
   )
 WHERE type = 'table' AND name = 'project';
-- RESET reloads this connection's schema too (see 00009).
PRAGMA writable_schema = RESET;

-- 3. Bump the schema cookie so other pooled connections reload it as well.
CREATE TABLE __schema_reload (x);
DROP TABLE __schema_reload;

-- +goose Down
-- One-way: rolling back must not reintroduce the corrupted definition.
