-- +goose Up
-- Task listings count each task's incoming links (unresolved blockers, subtask
-- progress) with a correlated subquery on toTask. UNIQUE(fromTask, ...) only
-- indexes the from side, so without this every listed task scans the table.
CREATE INDEX taskRelationshipTo ON task_relationship(toTask, relationshipType);

-- +goose Down
DROP INDEX taskRelationshipTo;
