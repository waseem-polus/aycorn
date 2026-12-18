package repos

import (
	"database/sql"
	"strings"

	models "github.com/waseem-polus/aycorn/server/internal/models"
)

type TaskRelationshipRepo struct {
	DB *sql.DB
}

type TaskRelationshipTypeFilters struct {
	SearchQuery   string
	BehaviorQuery string
}

func scanTaskRelationshipType(scanner interface {
	Scan(...any) error
}, t *models.TaskRelationshipType) error {
	return scanner.Scan(
		&t.ID,
		&t.FromName,
		&t.ToName,
		&t.Behavior,
		&t.Icon,
		&t.Color,
		&t.IsSystem,
		&t.UsageCount,
	)
}

func (repo *TaskRelationshipRepo) AllTypes(filters *TaskRelationshipTypeFilters) ([]models.TaskRelationshipType, error) {
	query := `
		SELECT trt.id, trt.fromName, trt.toName, trt.behavior, trt.icon, trt.color, trt.isSystem,
		       COUNT(tr.id) as usageCount
		  FROM task_relationship_type trt
		  LEFT JOIN task_relationship tr ON tr.relationshipType = trt.id
		 WHERE 1=1
	`
	args := []any{}
	if filters.SearchQuery != "" {
		query += " AND (trt.fromName LIKE ? OR trt.toName LIKE ?)"
		args = append(args, "%"+filters.SearchQuery+"%", "%"+filters.SearchQuery+"%")
	}
	if filters.BehaviorQuery != "" {
		query += " AND trt.behavior = ?"
		args = append(args, filters.BehaviorQuery)
	}
	query += " GROUP BY trt.id ORDER BY trt.id;"

	rows, err := repo.DB.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	types := []models.TaskRelationshipType{}
	for rows.Next() {
		t := models.TaskRelationshipType{}
		if err := scanTaskRelationshipType(rows, &t); err != nil {
			return nil, err
		}
		types = append(types, t)
	}

	return types, rows.Err()
}

// ForTask returns every relationship involving taskId, summarized from that
// task's perspective: Direction tells whether the queried task is the "from" or
// "to" side, and Other describes the task on the opposite side.
func (repo *TaskRelationshipRepo) ForTask(taskId int) ([]models.TaskRelationship, error) {
	query := `
		SELECT tr.id,
		       CASE WHEN tr.fromTask = ? THEN 'from' ELSE 'to' END,
		       trt.id, trt.fromName, trt.toName, trt.behavior, trt.icon, trt.color, trt.isSystem,
		       ot.id, COALESCE(ot.name, ''), c.project, p.name, c.name,
		       COALESCE(ot.priority, ''), (s.type = 'done'),
		       s.id, s.workflow, s.name, COALESCE(s.description, ''), s.color, s.icon, s.position, s.type,
		       tt.id, tt.name, COALESCE(tt.description, ''), tt.icon, tt.color, tt.isDefault
		  FROM task_relationship tr
		  JOIN task_relationship_type trt ON trt.id = tr.relationshipType
		  JOIN task ot ON ot.id = CASE WHEN tr.fromTask = ? THEN tr.toTask ELSE tr.fromTask END
		  JOIN checklist c ON c.id = ot.checklist
		  JOIN project p ON p.id = c.project
		  JOIN stage s ON s.id = ot.stage
		  JOIN task_type tt ON tt.id = ot.type
		 WHERE tr.fromTask = ? OR tr.toTask = ?
		 ORDER BY tr.id;
	`
	rows, err := repo.DB.Query(query, taskId, taskId, taskId, taskId)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	relationships := []models.TaskRelationship{}
	for rows.Next() {
		r := models.TaskRelationship{}
		if err := rows.Scan(
			&r.ID,
			&r.Direction,
			&r.Type.ID,
			&r.Type.FromName,
			&r.Type.ToName,
			&r.Type.Behavior,
			&r.Type.Icon,
			&r.Type.Color,
			&r.Type.IsSystem,
			&r.Other.ID,
			&r.Other.Name,
			&r.Other.ProjectID,
			&r.Other.ProjectName,
			&r.Other.ChecklistName,
			&r.Other.Priority,
			&r.Other.IsDone,
			&r.Other.Stage.ID,
			&r.Other.Stage.Workflow,
			&r.Other.Stage.Name,
			&r.Other.Stage.Description,
			&r.Other.Stage.Color,
			&r.Other.Stage.Icon,
			&r.Other.Stage.Position,
			&r.Other.Stage.Type,
			&r.Other.Type.ID,
			&r.Other.Type.Name,
			&r.Other.Type.Description,
			&r.Other.Type.Icon,
			&r.Other.Type.Color,
			&r.Other.Type.IsDefault,
		); err != nil {
			return nil, err
		}
		relationships = append(relationships, r)
	}

	return relationships, rows.Err()
}

func (repo *TaskRelationshipRepo) CreateType(fromName, toName, behavior, icon, color string) (int, error) {
	res, err := repo.DB.Exec(
		`INSERT INTO task_relationship_type (fromName, toName, behavior, icon, color) VALUES (?, ?, ?, ?, ?)`,
		fromName, toName, behavior, icon, color,
	)
	if err != nil {
		return 0, err
	}
	id, err := res.LastInsertId()
	return int(id), err
}

func (repo *TaskRelationshipRepo) UpdateType(id int, fromName, toName, behavior, icon, color string) error {
	res, err := repo.DB.Exec(
		`UPDATE task_relationship_type SET fromName=?, toName=?, behavior=?, icon=?, color=? WHERE id=? AND isSystem=0`,
		fromName, toName, behavior, icon, color, id,
	)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (repo *TaskRelationshipRepo) UpdateTypeIcon(id int, icon string) error {
	res, err := repo.DB.Exec(
		`UPDATE task_relationship_type SET icon=? WHERE id=?`,
		icon, id,
	)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (repo *TaskRelationshipRepo) UpdateTypeNames(id int, fromName, toName string) error {
	res, err := repo.DB.Exec(
		`UPDATE task_relationship_type SET fromName=?, toName=? WHERE id=? AND isSystem=0`,
		fromName, toName, id,
	)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (repo *TaskRelationshipRepo) DeleteType(id int) error {
	tx, err := repo.DB.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()

	// Cascade-delete relationships first (FK is RESTRICT, not CASCADE)
	if _, err := tx.Exec(`DELETE FROM task_relationship WHERE relationshipType=?`, id); err != nil {
		return err
	}

	res, err := tx.Exec(`DELETE FROM task_relationship_type WHERE id=? AND isSystem=0`, id)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return sql.ErrNoRows
	}

	return tx.Commit()
}

func (repo *TaskRelationshipRepo) UpdateManyBehavior(ids []int, behavior, color string) (int, error) {
	if len(ids) == 0 {
		return 0, nil
	}
	placeholders, args := intIdPlaceholders(ids)
	query := "UPDATE task_relationship_type SET behavior=?, color=? WHERE id IN (" + placeholders + ") AND isSystem=0;"
	args = append([]any{behavior, color}, args...)

	res, err := repo.DB.Exec(query, args...)
	if err != nil {
		return 0, err
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return 0, err
	}
	return int(affected), nil
}

func (repo *TaskRelationshipRepo) DeleteMany(ids []int) (int, error) {
	if len(ids) == 0 {
		return 0, nil
	}

	tx, err := repo.DB.Begin()
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	placeholders, args := intIdPlaceholders(ids)

	if _, err := tx.Exec(
		"DELETE FROM task_relationship WHERE relationshipType IN ("+placeholders+");",
		args...,
	); err != nil {
		return 0, err
	}

	res, err := tx.Exec(
		"DELETE FROM task_relationship_type WHERE id IN ("+placeholders+") AND isSystem=0;",
		args...,
	)
	if err != nil {
		return 0, err
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return 0, err
	}

	if err := tx.Commit(); err != nil {
		return 0, err
	}
	return int(affected), nil
}

func (repo *TaskRelationshipRepo) Create(fromTaskID, toTaskID, typeID int) error {
	_, err := repo.DB.Exec(
		`INSERT INTO task_relationship (fromTask, toTask, relationshipType) VALUES (?, ?, ?)`,
		fromTaskID, toTaskID, typeID,
	)
	return err
}

// CreateMany inserts one row per (fromTask, toTask) pair, all sharing typeID,
// in a single statement. INSERT OR IGNORE relies on the existing
// UNIQUE(fromTask, toTask, relationshipType) constraint to silently skip
// pairs that are already linked, rather than erroring the whole batch.
func (repo *TaskRelationshipRepo) CreateMany(pairs [][2]int, typeID int) (int, error) {
	if len(pairs) == 0 {
		return 0, nil
	}

	placeholders := make([]string, len(pairs))
	args := make([]any, 0, len(pairs)*3)
	for i, pair := range pairs {
		placeholders[i] = "(?, ?, ?)"
		args = append(args, pair[0], pair[1], typeID)
	}

	query := "INSERT OR IGNORE INTO task_relationship (fromTask, toTask, relationshipType) VALUES " +
		strings.Join(placeholders, ", ") + ";"

	res, err := repo.DB.Exec(query, args...)
	if err != nil {
		return 0, err
	}
	affected, err := res.RowsAffected()
	if err != nil {
		return 0, err
	}
	return int(affected), nil
}

func (repo *TaskRelationshipRepo) Delete(id int) error {
	res, err := repo.DB.Exec(`DELETE FROM task_relationship WHERE id = ?`, id)
	if err != nil {
		return err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return sql.ErrNoRows
	}
	return nil
}

// Replace points relationship id at a new (fromTask, toTask, relationshipType)
// in one transaction. It deletes and re-inserts rather than updating in
// place so the linkRemoved/linkAdded activity triggers record the change on
// both tasks. The link keeps its id, so a client showing it doesn't lose it.
// Returns sql.ErrNoRows if id doesn't exist.
func (repo *TaskRelationshipRepo) Replace(id, fromTaskID, toTaskID, typeID int) (int64, error) {
	tx, err := repo.DB.Begin()
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	res, err := tx.Exec(`DELETE FROM task_relationship WHERE id = ?`, id)
	if err != nil {
		return 0, err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return 0, err
	}
	if n == 0 {
		return 0, sql.ErrNoRows
	}

	var newID int64
	err = tx.QueryRow(
		`INSERT INTO task_relationship (id, fromTask, toTask, relationshipType) VALUES (?, ?, ?, ?) RETURNING id`,
		id, fromTaskID, toTaskID, typeID,
	).Scan(&newID)
	if err != nil {
		return 0, err
	}

	if err := tx.Commit(); err != nil {
		return 0, err
	}
	return newID, nil
}

// CreateTaskWithRelationships inserts a new task into projectID's default
// checklist and its workflow's open stage, then links it to every task in
// linkedTaskIDs with typeID, all in one transaction — so a failed link never
// leaves an orphan task behind. newTaskIsFrom picks which side of each link
// the new task lands on. Returns the new task's id and how many links were
// inserted (already-linked pairs are ignored by the UNIQUE constraint).
// sql.ErrNoRows means the project has no default checklist or open stage.
func (repo *TaskRelationshipRepo) CreateTaskWithRelationships(
	projectID int,
	name string,
	priority string,
	taskTypeID int,
	typeID int,
	newTaskIsFrom bool,
	linkedTaskIDs []int,
) (int64, int, error) {
	tx, err := repo.DB.Begin()
	if err != nil {
		return 0, 0, err
	}
	defer tx.Rollback()

	var newID int64
	err = tx.QueryRow(`
		INSERT INTO task (name, body, checklist, hasTimePlannedStart, hasTimePlannedEnd, assignee, priority, type, stage)
		SELECT ?, '[]', c.id, 0, 0, '', ?, ?, s.id
		FROM checklist c
		JOIN project p ON p.id = c.project
		JOIN stage s ON s.workflow = p.workflow AND s.type = 'open'
		WHERE c.project = ? AND c.isDefault = 1
		LIMIT 1
		RETURNING id;
	`, name, priority, taskTypeID, projectID).Scan(&newID)
	if err != nil {
		return 0, 0, err
	}

	affected := 0
	if len(linkedTaskIDs) > 0 {
		placeholders := make([]string, len(linkedTaskIDs))
		args := make([]any, 0, len(linkedTaskIDs)*3)
		for i, otherID := range linkedTaskIDs {
			placeholders[i] = "(?, ?, ?)"
			if newTaskIsFrom {
				args = append(args, newID, otherID, typeID)
			} else {
				args = append(args, otherID, newID, typeID)
			}
		}
		res, err := tx.Exec(
			"INSERT OR IGNORE INTO task_relationship (fromTask, toTask, relationshipType) VALUES "+
				strings.Join(placeholders, ", ")+";",
			args...,
		)
		if err != nil {
			return 0, 0, err
		}
		n, err := res.RowsAffected()
		if err != nil {
			return 0, 0, err
		}
		affected = int(n)
	}

	if err := tx.Commit(); err != nil {
		return 0, 0, err
	}
	return newID, affected, nil
}
