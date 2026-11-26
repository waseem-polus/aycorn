-- +goose Up

-- A task's activity timeline: comments and auto-recorded change events in one
-- table, so the timeline is a single ordered query.
--
-- kind has no CHECK on purpose (like board_view.type): a new event kind needs
-- no migration. data is a JSON payload that SNAPSHOTS labels (stage, type, task
-- and link names) at write time, so history stays readable after a rename or
-- delete; ids ride along so the client can link to things that still exist.
-- body is the comment text and is only set when kind = 'comment'.
CREATE TABLE task_activity (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    task         INTEGER NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    kind         TEXT    NOT NULL,
    data         TEXT    NOT NULL DEFAULT '{}',
    body         TEXT,
    timeCreated  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX taskActivityTask ON task_activity(task, timeCreated);

-- +goose StatementBegin
CREATE TRIGGER task_activity_timeModified
AFTER UPDATE ON task_activity
FOR EACH ROW
WHEN NEW.timeModified IS OLD.timeModified
BEGIN
    UPDATE task_activity SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;
-- +goose StatementEnd

-- Events are recorded by triggers so every write path (single update, bulk
-- update, move/copy, relationship create/bulk/linked-task) is covered without
-- each service having to remember. The body is deliberately not tracked: it is
-- autosaved on an interval and would flood the timeline.

-- +goose StatementBegin
CREATE TRIGGER taskActivity_created
AFTER INSERT ON task
FOR EACH ROW
BEGIN
    INSERT INTO task_activity (task, kind) VALUES (NEW.id, 'created');
END;
-- +goose StatementEnd

-- +goose StatementBegin
CREATE TRIGGER taskActivity_stage
AFTER UPDATE OF stage ON task
FOR EACH ROW
WHEN NEW.stage IS NOT OLD.stage
BEGIN
    INSERT INTO task_activity (task, kind, data)
    SELECT NEW.id, 'stage', json_object(
        'fromId', OLD.stage,
        'from',   (SELECT name FROM stage WHERE id = OLD.stage),
        'toId',   s.id,
        'to',     s.name,
        'icon',   s.icon,
        'color',  s.color,
        'type',   s.type
    )
    FROM stage s WHERE s.id = NEW.stage;
END;
-- +goose StatementEnd

-- Closing a subtask is also recorded on each parent. In a 'subtask' link the
-- fromTask is the subtask and the toTask its parent.
-- +goose StatementBegin
CREATE TRIGGER taskActivity_subtaskClosed
AFTER UPDATE OF stage ON task
FOR EACH ROW
WHEN NEW.stage IS NOT OLD.stage
 AND (SELECT type FROM stage WHERE id = NEW.stage) = 'done'
 AND (SELECT type FROM stage WHERE id = OLD.stage) IS NOT 'done'
BEGIN
    INSERT INTO task_activity (task, kind, data)
    SELECT r.toTask, 'subtaskClosed', json_object('taskId', NEW.id, 'task', NEW.name)
    FROM task_relationship r
    JOIN task_relationship_type t ON t.id = r.relationshipType
    WHERE r.fromTask = NEW.id AND t.behavior = 'subtask';
END;
-- +goose StatementEnd

-- +goose StatementBegin
CREATE TRIGGER taskActivity_priority
AFTER UPDATE OF priority ON task
FOR EACH ROW
WHEN NEW.priority IS NOT OLD.priority
BEGIN
    INSERT INTO task_activity (task, kind, data)
    VALUES (NEW.id, 'priority', json_object('from', OLD.priority, 'to', NEW.priority));
END;
-- +goose StatementEnd

-- +goose StatementBegin
CREATE TRIGGER taskActivity_type
AFTER UPDATE OF type ON task
FOR EACH ROW
WHEN NEW.type IS NOT OLD.type
BEGIN
    INSERT INTO task_activity (task, kind, data)
    SELECT NEW.id, 'type', json_object(
        'fromId', OLD.type,
        'from',   (SELECT name FROM task_type WHERE id = OLD.type),
        'toId',   t.id,
        'to',     t.name,
        'icon',   t.icon,
        'color',  t.color
    )
    FROM task_type t WHERE t.id = NEW.type;
END;
-- +goose StatementEnd

-- assignee is free text where '' and NULL both mean "unassigned".
-- +goose StatementBegin
CREATE TRIGGER taskActivity_assignee
AFTER UPDATE OF assignee ON task
FOR EACH ROW
WHEN COALESCE(NEW.assignee, '') IS NOT COALESCE(OLD.assignee, '')
BEGIN
    INSERT INTO task_activity (task, kind, data)
    VALUES (NEW.id, 'assignee', json_object(
        'from', NULLIF(OLD.assignee, ''),
        'to',   NULLIF(NEW.assignee, '')
    ));
END;
-- +goose StatementEnd

-- +goose StatementBegin
CREATE TRIGGER taskActivity_renamed
AFTER UPDATE OF name ON task
FOR EACH ROW
WHEN COALESCE(NEW.name, '') IS NOT COALESCE(OLD.name, '')
BEGIN
    INSERT INTO task_activity (task, kind, data)
    VALUES (NEW.id, 'renamed', json_object('from', OLD.name, 'to', NEW.name));
END;
-- +goose StatementEnd

-- +goose StatementBegin
CREATE TRIGGER taskActivity_dates
AFTER UPDATE OF timePlannedStart, timePlannedEnd, hasTimePlannedStart, hasTimePlannedEnd ON task
FOR EACH ROW
WHEN NEW.timePlannedStart IS NOT OLD.timePlannedStart
  OR NEW.timePlannedEnd IS NOT OLD.timePlannedEnd
  OR NEW.hasTimePlannedStart IS NOT OLD.hasTimePlannedStart
  OR NEW.hasTimePlannedEnd IS NOT OLD.hasTimePlannedEnd
BEGIN
    INSERT INTO task_activity (task, kind, data)
    VALUES (NEW.id, 'dates', json_object(
        'start',    NEW.timePlannedStart,
        'end',      NEW.timePlannedEnd,
        'hasStart', json(CASE WHEN NEW.hasTimePlannedStart THEN 'true' ELSE 'false' END),
        'hasEnd',   json(CASE WHEN NEW.hasTimePlannedEnd THEN 'true' ELSE 'false' END)
    ));
END;
-- +goose StatementEnd

-- +goose StatementBegin
CREATE TRIGGER taskActivity_moved
AFTER UPDATE OF checklist ON task
FOR EACH ROW
WHEN NEW.checklist IS NOT OLD.checklist
BEGIN
    INSERT INTO task_activity (task, kind, data)
    SELECT NEW.id, 'moved', json_object(
        'from',        (SELECT p.name FROM checklist c JOIN project p ON p.id = c.project WHERE c.id = OLD.checklist),
        'toProjectId', p.id,
        'to',          p.name,
        'checklist',   c.name
    )
    FROM checklist c JOIN project p ON p.id = c.project
    WHERE c.id = NEW.checklist;
END;
-- +goose StatementEnd

-- A link is recorded on both tasks, each worded from its own side.
-- +goose StatementBegin
CREATE TRIGGER taskActivity_linkAdded
AFTER INSERT ON task_relationship
FOR EACH ROW
BEGIN
    INSERT INTO task_activity (task, kind, data)
    SELECT NEW.fromTask, 'linkAdded', json_object(
        'typeId', t.id, 'label', t.fromName, 'behavior', t.behavior, 'icon', t.icon, 'color', t.color,
        'taskId', NEW.toTask, 'task', (SELECT name FROM task WHERE id = NEW.toTask)
    )
    FROM task_relationship_type t WHERE t.id = NEW.relationshipType;

    INSERT INTO task_activity (task, kind, data)
    SELECT NEW.toTask, 'linkAdded', json_object(
        'typeId', t.id, 'label', t.toName, 'behavior', t.behavior, 'icon', t.icon, 'color', t.color,
        'taskId', NEW.fromTask, 'task', (SELECT name FROM task WHERE id = NEW.fromTask)
    )
    FROM task_relationship_type t WHERE t.id = NEW.relationshipType;
END;
-- +goose StatementEnd

-- Also fires when a task delete cascades to its links: the surviving side
-- records the removal, and the EXISTS guards skip the task being deleted (an
-- activity row for it would violate the foreign key).
-- +goose StatementBegin
CREATE TRIGGER taskActivity_linkRemoved
AFTER DELETE ON task_relationship
FOR EACH ROW
BEGIN
    INSERT INTO task_activity (task, kind, data)
    SELECT OLD.fromTask, 'linkRemoved', json_object(
        'typeId', t.id, 'label', t.fromName, 'behavior', t.behavior, 'icon', t.icon, 'color', t.color,
        'taskId', OLD.toTask, 'task', (SELECT name FROM task WHERE id = OLD.toTask)
    )
    FROM task_relationship_type t
    WHERE t.id = OLD.relationshipType
      AND EXISTS (SELECT 1 FROM task WHERE id = OLD.fromTask);

    INSERT INTO task_activity (task, kind, data)
    SELECT OLD.toTask, 'linkRemoved', json_object(
        'typeId', t.id, 'label', t.toName, 'behavior', t.behavior, 'icon', t.icon, 'color', t.color,
        'taskId', OLD.fromTask, 'task', (SELECT name FROM task WHERE id = OLD.fromTask)
    )
    FROM task_relationship_type t
    WHERE t.id = OLD.relationshipType
      AND EXISTS (SELECT 1 FROM task WHERE id = OLD.toTask);
END;
-- +goose StatementEnd

-- Seed a 'created' event for existing tasks so every timeline has a start.
INSERT INTO task_activity (task, kind, timeCreated, timeModified)
SELECT id, 'created', timeCreated, timeCreated FROM task WHERE timeCreated IS NOT NULL;

-- +goose Down

DROP TRIGGER IF EXISTS taskActivity_linkRemoved;
DROP TRIGGER IF EXISTS taskActivity_linkAdded;
DROP TRIGGER IF EXISTS taskActivity_moved;
DROP TRIGGER IF EXISTS taskActivity_dates;
DROP TRIGGER IF EXISTS taskActivity_renamed;
DROP TRIGGER IF EXISTS taskActivity_assignee;
DROP TRIGGER IF EXISTS taskActivity_type;
DROP TRIGGER IF EXISTS taskActivity_priority;
DROP TRIGGER IF EXISTS taskActivity_subtaskClosed;
DROP TRIGGER IF EXISTS taskActivity_stage;
DROP TRIGGER IF EXISTS taskActivity_created;
DROP TRIGGER IF EXISTS task_activity_timeModified;
DROP INDEX IF EXISTS taskActivityTask;
DROP TABLE IF EXISTS task_activity;
