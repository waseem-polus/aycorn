-- +goose Up
-- A task's timeCompleted follows its stage's type. The task triggers only cover
-- a task changing stage, so retyping a stage needs its own.
-- +goose StatementBegin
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
-- +goose StatementEnd

-- Backfill done tasks that lost or never got a completion date. The real time
-- is unknown, so the last modification stands in for it.
UPDATE task
   SET timeCompleted = COALESCE(timeModified, strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
 WHERE timeCompleted IS NULL
   AND stage IN (SELECT id FROM stage WHERE type = 'done');

-- +goose Down
DROP TRIGGER IF EXISTS syncTaskTimeCompletedOnStageType_Update;
