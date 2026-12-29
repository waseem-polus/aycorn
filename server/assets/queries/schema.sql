CREATE TABLE workflow (
    id INTEGER PRIMARY KEY,
    name VARCHAR NOT NULL,
    description VARCHAR,
    timeCreated TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TRIGGER setWorkflowTimeModified
AFTER UPDATE ON workflow
FOR EACH ROW
WHEN NEW.timeModified IS OLD.timeModified
BEGIN
    UPDATE workflow SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;

CREATE TABLE stage (
    id INTEGER PRIMARY KEY,
    workflow INTEGER NOT NULL,
    name VARCHAR NOT NULL,
    description VARCHAR,
    color VARCHAR NOT NULL,
    icon VARCHAR NOT NULL,
    position INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('open', 'todo', 'doing', 'done')),
    timeCreated TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),

    FOREIGN KEY (workflow) REFERENCES workflow(id) ON DELETE CASCADE
);

CREATE UNIQUE INDEX oneOpenStagePerWorkflow ON stage(workflow) WHERE type = 'open';

CREATE TRIGGER setStageTimeModified
AFTER UPDATE ON stage
FOR EACH ROW
WHEN NEW.timeModified IS OLD.timeModified
BEGIN
    UPDATE stage SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;

CREATE TRIGGER cascadeStageUpdateToWorkflow
AFTER UPDATE ON stage
FOR EACH ROW
BEGIN
    UPDATE workflow SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE id = NEW.workflow;
END;

-- Added in migration 00008: folders for grouping projects on the projects page.
CREATE TABLE project_folder (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL DEFAULT '',
    isDefault    INTEGER NOT NULL DEFAULT 0 CHECK(isDefault IN (0, 1)),
    sortOrder    INTEGER NOT NULL DEFAULT 0,
    timeCreated  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TRIGGER project_folder_timeModified
AFTER UPDATE ON project_folder
FOR EACH ROW
BEGIN
    UPDATE project_folder SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = OLD.id;
END;

CREATE TABLE project (
    id INTEGER PRIMARY KEY,
    name VARCHAR,
    workflow INTEGER,
    timeCreated TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    -- Added in migration 00008.
    folder INTEGER REFERENCES project_folder(id) ON DELETE RESTRICT,
    archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0, 1)),
    -- Added in migration 00010.
    icon TEXT NOT NULL DEFAULT 'folder',
    color TEXT NOT NULL DEFAULT 'gray',

    FOREIGN KEY (workflow) REFERENCES workflow(id)
);

-- Added in migration 00008: pin membership *and* pin order. Row existence ==
-- pinned; there is no `pinned` column on project. Pin order drives the sidebar.
CREATE TABLE pinned_project (
    project   INTEGER PRIMARY KEY REFERENCES project(id) ON DELETE CASCADE,
    sortIndex INTEGER NOT NULL
);

-- Narrowed in migration 00008: only a content change bumps timeModified, so
-- filing into a folder or archiving doesn't reshuffle the "last updated" sort.
CREATE TRIGGER setProjectTimeModified
AFTER UPDATE ON project
FOR EACH ROW
WHEN NEW.timeModified IS OLD.timeModified
 AND (NEW.name IS NOT OLD.name OR NEW.workflow IS NOT OLD.workflow)
BEGIN
    UPDATE project SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;

CREATE TABLE checklist (
    id INTEGER PRIMARY KEY,
    project INTEGER,
    name VARCHAR,
    description VARCHAR DEFAULT '',
    timeCreated TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    isDefault BOOLEAN,

    FOREIGN KEY (project) REFERENCES project(id)
);

CREATE TRIGGER setChecklistTimeModified
AFTER UPDATE ON checklist
FOR EACH ROW
WHEN NEW.timeModified IS OLD.timeModified
BEGIN
    UPDATE checklist SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;

CREATE TRIGGER oneDefaultChecklistPerProject_Update
AFTER UPDATE OF isDefault ON checklist
WHEN NEW.isDefault = True
BEGIN
    UPDATE checklist
    SET isDefault = 0
    WHERE project = NEW.project
      AND id != NEW.id
      AND isDefault = 1;
END;

CREATE TRIGGER oneDefaultChecklistPerProject_Insert
AFTER INSERT ON checklist
WHEN NEW.isDefault = 1
BEGIN
    UPDATE checklist
    SET isDefault = 0
    WHERE project = NEW.project
      AND id != NEW.id
      AND isDefault = 1;
END;

-- Added in migration 00003: task types as a first-class table.
CREATE TABLE task_type_category (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL DEFAULT '',
    isDefault    INTEGER NOT NULL DEFAULT 0 CHECK(isDefault IN (0, 1)),
    sortOrder    INTEGER NOT NULL DEFAULT 0,
    timeCreated  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TRIGGER task_type_category_timeModified
AFTER UPDATE ON task_type_category
FOR EACH ROW
BEGIN
    UPDATE task_type_category SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = OLD.id;
END;

CREATE TABLE task_type (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    description  TEXT    NOT NULL DEFAULT '',
    icon         TEXT    NOT NULL DEFAULT 'square-check',
    color        TEXT    NOT NULL DEFAULT 'gray',
    isDefault    INTEGER NOT NULL DEFAULT 0 CHECK(isDefault IN (0, 1)),
    category     INTEGER REFERENCES task_type_category(id) ON DELETE RESTRICT,
    timeCreated  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TRIGGER task_type_timeModified
AFTER UPDATE ON task_type
FOR EACH ROW
BEGIN
    UPDATE task_type SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = OLD.id;
END;

-- DEPRECATED. Task types used to be enabled per project; every type is now
-- available in every project, and no application code reads or writes this
-- table. It is kept only so the historical enablement data survives one more
-- release, and will be dropped by a future migration.
CREATE TABLE project_task_type (
    project   INTEGER NOT NULL REFERENCES project(id) ON DELETE CASCADE,
    task_type INTEGER NOT NULL REFERENCES task_type(id) ON DELETE CASCADE,
    PRIMARY KEY (project, task_type)
);

CREATE TABLE task (
    id                  INTEGER PRIMARY KEY,
    checklist           INTEGER,
    stage               INTEGER NOT NULL,
    type                INTEGER NOT NULL REFERENCES task_type(id),
    name                VARCHAR DEFAULT '',
    body                TEXT    DEFAULT '[]',
    timeCreated         TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified        TIMESTAMP DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timePlannedStart    TIMESTAMP DEFAULT NULL,
    timePlannedEnd      TIMESTAMP DEFAULT NULL,
    hasTimePlannedStart BOOLEAN NOT NULL DEFAULT 0,
    hasTimePlannedEnd   BOOLEAN NOT NULL DEFAULT 0,
    timeCompleted       TIMESTAMP DEFAULT NULL,
    assignee            VARCHAR,
    priority            TEXT CHECK(priority IN ('Urgent','High','Medium','Low')),

    FOREIGN KEY (checklist) REFERENCES checklist(id),
    FOREIGN KEY (stage)     REFERENCES stage(id) ON DELETE RESTRICT
);

CREATE TRIGGER setTaskTimeModified
AFTER UPDATE ON task
FOR EACH ROW
WHEN NEW.timeModified IS OLD.timeModified
BEGIN
    UPDATE task SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;

CREATE TRIGGER cascadeTaskUpdateToParents
AFTER UPDATE ON task
FOR EACH ROW
BEGIN
    UPDATE checklist SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE id = NEW.checklist;
    UPDATE project SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE id = (SELECT project FROM checklist WHERE id = NEW.checklist);
END;

CREATE TRIGGER cascadeChecklistUpdateToProject
AFTER UPDATE ON checklist
FOR EACH ROW
BEGIN
    UPDATE project SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
      WHERE id = NEW.project;
END;

CREATE TRIGGER checkTimePlannedEnd_Insert
BEFORE INSERT ON task
WHEN NEW.timePlannedEnd IS NOT NULL
   AND (NEW.timePlannedStart IS NULL OR NEW.timePlannedEnd < NEW.timePlannedStart)
BEGIN
    SELECT RAISE(ABORT, 'timePlannedEnd cannot be set without timePlannedStart, and must be on or after it');
END;

CREATE TRIGGER checkTimePlannedEnd_Update
BEFORE UPDATE ON task
WHEN NEW.timePlannedEnd IS NOT NULL
   AND (NEW.timePlannedStart IS NULL OR NEW.timePlannedEnd < NEW.timePlannedStart)
BEGIN
    SELECT RAISE(ABORT, 'timePlannedEnd cannot be set without timePlannedStart, and must be on or after it');
END;

CREATE TRIGGER setTaskTimeCompletedOnDoneStage_Insert
AFTER INSERT ON task
FOR EACH ROW
WHEN NEW.timeCompleted IS NULL
   AND (SELECT type FROM stage WHERE id = NEW.stage) = 'done'
BEGIN
    UPDATE task SET timeCompleted = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;

CREATE TRIGGER setTaskTimeCompletedOnDoneStage_Update
AFTER UPDATE OF stage ON task
FOR EACH ROW
WHEN NEW.stage IS NOT OLD.stage
BEGIN
    UPDATE task
    SET timeCompleted = CASE
        WHEN (SELECT type FROM stage WHERE id = NEW.stage) = 'done' AND NEW.timeCompleted IS NULL
            THEN strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
        WHEN (SELECT type FROM stage WHERE id = NEW.stage) != 'done'
            THEN NULL
        ELSE NEW.timeCompleted
    END
    WHERE id = NEW.id;
END;

CREATE TRIGGER syncTaskTimeCompletedOnStageType_Update
AFTER UPDATE OF type ON stage
FOR EACH ROW
WHEN (OLD.type = 'done') <> (NEW.type = 'done')
BEGIN
    UPDATE task
    SET timeCompleted = CASE
        WHEN NEW.type = 'done' THEN strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
        ELSE NULL
    END
    WHERE stage = NEW.id;
END;

CREATE TABLE task_relationship_type (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    fromName     TEXT    NOT NULL,
    toName       TEXT    NOT NULL,
    behavior     TEXT    NOT NULL CHECK(behavior IN ('blocking', 'subtask', 'link')),
    icon         TEXT    NOT NULL DEFAULT 'link',
    color        TEXT    NOT NULL DEFAULT 'gray',
    isSystem     INTEGER NOT NULL DEFAULT 0 CHECK(isSystem IN (0, 1)),
    timeCreated  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TRIGGER task_relationship_type_timeModified
AFTER UPDATE ON task_relationship_type
FOR EACH ROW
BEGIN
    UPDATE task_relationship_type SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = OLD.id;
END;

CREATE TABLE task_relationship (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    fromTask         INTEGER NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    toTask           INTEGER NOT NULL REFERENCES task(id) ON DELETE CASCADE,
    relationshipType INTEGER NOT NULL REFERENCES task_relationship_type(id) ON DELETE RESTRICT,
    timeCreated      TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified     TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    CHECK (fromTask <> toTask),
    UNIQUE (fromTask, toTask, relationshipType)
);

CREATE INDEX taskRelationshipTo ON task_relationship(toTask, relationshipType);

CREATE TRIGGER task_relationship_timeModified
AFTER UPDATE ON task_relationship
FOR EACH ROW
BEGIN
    UPDATE task_relationship SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = OLD.id;
END;

-- A named, reusable filter. `definition` is the client's versioned filter
-- definition (basic filters + condition tree) stored as JSON. Cosmetic fields
-- (color, icon, description) are meant to arrive later as nullable columns.
CREATE TABLE saved_filter (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT    NOT NULL,
    definition   TEXT    NOT NULL CHECK (json_valid(definition)),
    timeCreated  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TRIGGER saved_filter_timeModified
AFTER UPDATE ON saved_filter
FOR EACH ROW
BEGIN
    UPDATE saved_filter SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = OLD.id;
END;

-- Where a filter shows up as a chip: pinned to one view, in bar order.
-- Which filters are toggled on is client state kept per board, so a filter
-- pinned to several views of a board is on or off in all of them. Deleting
-- the filter or the view drops the pin.
CREATE TABLE saved_filter_pin (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    filter   INTEGER NOT NULL REFERENCES saved_filter(id) ON DELETE CASCADE,
    view     INTEGER NOT NULL REFERENCES board_view(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    UNIQUE (filter, view)
);

CREATE INDEX savedFilterPinView ON saved_filter_pin(view, position);

-- App-wide preferences, one row. Each setting is a real, constrained column so
-- the database rejects bad values; a new setting is a new column.
-- weekStartsOn follows date-fns: 0 = Sunday, 1 = Monday.
CREATE TABLE app_settings (
    id           INTEGER PRIMARY KEY CHECK (id = 1),
    weekStartsOn INTEGER NOT NULL DEFAULT 1 CHECK (weekStartsOn IN (0, 1))
);

INSERT INTO app_settings (id) VALUES (1);

-- A user-defined way of looking at a board's tasks (Notion-style). Named
-- board_view because VIEW is an SQL keyword. `type` (list / board / month /
-- week) and `groupBy` are unconstrained on purpose — the service validates
-- them, so new layouts and groupings need no migration. `source` is the view's
-- own filter, in the same versioned JSON shape as saved_filter.definition.
-- `sort` is an ordered array of {property, direction} rules (service-validated).
CREATE TABLE board_view (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    surface      TEXT    NOT NULL,
    project      INTEGER REFERENCES project(id) ON DELETE CASCADE,
    name         TEXT    NOT NULL,
    icon         TEXT    NOT NULL DEFAULT 'rows-3',
    color        TEXT    NOT NULL DEFAULT 'gray',
    type         TEXT    NOT NULL,
    groupBy      TEXT,
    groupOptions TEXT    NOT NULL DEFAULT '{}' CHECK (json_valid(groupOptions)),
    source       TEXT    NOT NULL CHECK (json_valid(source)),
    position     INTEGER NOT NULL,
    timeCreated  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    timeModified TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    sort         TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(sort)),
    CHECK ((surface = 'project') = (project IS NOT NULL))
);

CREATE INDEX viewBoard ON board_view(surface, project, position);

CREATE TRIGGER board_view_timeModified
AFTER UPDATE ON board_view
FOR EACH ROW
WHEN NEW.timeModified = OLD.timeModified
BEGIN
    UPDATE board_view SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = OLD.id;
END;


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

CREATE TRIGGER task_activity_timeModified
AFTER UPDATE ON task_activity
FOR EACH ROW
WHEN NEW.timeModified IS OLD.timeModified
BEGIN
    UPDATE task_activity SET timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = NEW.id;
END;

-- Events are recorded by triggers so every write path (single update, bulk
-- update, move/copy, relationship create/bulk/linked-task) is covered without
-- each service having to remember. The body is deliberately not tracked: it is
-- autosaved on an interval and would flood the timeline.

CREATE TRIGGER taskActivity_created
AFTER INSERT ON task
FOR EACH ROW
BEGIN
    INSERT INTO task_activity (task, kind) VALUES (NEW.id, 'created');
END;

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

-- Closing a subtask is also recorded on each parent. In a 'subtask' link the
-- fromTask is the subtask and the toTask its parent.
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

CREATE TRIGGER taskActivity_priority
AFTER UPDATE OF priority ON task
FOR EACH ROW
WHEN NEW.priority IS NOT OLD.priority
BEGIN
    INSERT INTO task_activity (task, kind, data)
    VALUES (NEW.id, 'priority', json_object('from', OLD.priority, 'to', NEW.priority));
END;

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

-- assignee is free text where '' and NULL both mean "unassigned".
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

CREATE TRIGGER taskActivity_renamed
AFTER UPDATE OF name ON task
FOR EACH ROW
WHEN COALESCE(NEW.name, '') IS NOT COALESCE(OLD.name, '')
BEGIN
    INSERT INTO task_activity (task, kind, data)
    VALUES (NEW.id, 'renamed', json_object('from', OLD.name, 'to', NEW.name));
END;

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

-- A link is recorded on both tasks, each worded from its own side.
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

-- Also fires when a task delete cascades to its links: the surviving side
-- records the removal, and the EXISTS guards skip the task being deleted (an
-- activity row for it would violate the foreign key).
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

