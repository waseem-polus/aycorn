package repos

import (
	"database/sql"
	"encoding/json"

	models "github.com/waseem-polus/aycorn/server/internal/models"
)

type TaskActivityRepo struct {
	DB *sql.DB
}

const taskActivityColumns = "id, task, kind, data, COALESCE(body, ''), timeCreated, timeModified"

func scanTaskActivity(row interface{ Scan(...any) error }) (models.TaskActivity, error) {
	var a models.TaskActivity
	var data string
	if err := row.Scan(&a.ID, &a.Task, &a.Kind, &data, &a.Body, &a.TimeCreated, &a.TimeModified); err != nil {
		return a, err
	}
	a.Data = json.RawMessage(data)
	return a, nil
}

// ListForTask returns a task's timeline, oldest first.
func (repo *TaskActivityRepo) ListForTask(taskId int) ([]models.TaskActivity, error) {
	rows, err := repo.DB.Query(
		"SELECT "+taskActivityColumns+" FROM task_activity WHERE task = ? ORDER BY timeCreated, id;",
		taskId,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	activity := []models.TaskActivity{}
	for rows.Next() {
		a, err := scanTaskActivity(rows)
		if err != nil {
			return nil, err
		}
		activity = append(activity, a)
	}
	return activity, rows.Err()
}

func (repo *TaskActivityRepo) CreateComment(taskId int, body string) (models.TaskActivity, error) {
	row := repo.DB.QueryRow(
		"INSERT INTO task_activity (task, kind, body) VALUES (?, 'comment', ?) RETURNING "+taskActivityColumns+";",
		taskId, body,
	)
	return scanTaskActivity(row)
}

// UpdateComment edits a comment's text. Returns sql.ErrNoRows when id is not
// a comment, so events can never be edited through it.
func (repo *TaskActivityRepo) UpdateComment(id int, body string) (models.TaskActivity, error) {
	row := repo.DB.QueryRow(
		"UPDATE task_activity SET body = ?, timeModified = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ? AND kind = 'comment' RETURNING "+taskActivityColumns+";",
		body, id,
	)
	return scanTaskActivity(row)
}

// DeleteComment removes a comment. Returns sql.ErrNoRows when id is not a
// comment.
func (repo *TaskActivityRepo) DeleteComment(id int) error {
	res, err := repo.DB.Exec("DELETE FROM task_activity WHERE id = ? AND kind = 'comment';", id)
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
