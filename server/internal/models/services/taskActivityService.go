package services

import (
	"errors"
	"strings"

	"github.com/waseem-polus/aycorn/server/internal/models"
	"github.com/waseem-polus/aycorn/server/internal/models/repos"
)

var ErrEmptyComment = errors.New("a comment cannot be empty")

type TaskActivityService struct {
	ActivityRepo *repos.TaskActivityRepo
}

func (s *TaskActivityService) ListForTask(taskId int) ([]models.TaskActivity, error) {
	return s.ActivityRepo.ListForTask(taskId)
}

func (s *TaskActivityService) CreateComment(taskId int, body string) (models.TaskActivity, error) {
	body, err := normalizeComment(body)
	if err != nil {
		return models.TaskActivity{}, err
	}
	return s.ActivityRepo.CreateComment(taskId, body)
}

func (s *TaskActivityService) UpdateComment(id int, body string) (models.TaskActivity, error) {
	body, err := normalizeComment(body)
	if err != nil {
		return models.TaskActivity{}, err
	}
	return s.ActivityRepo.UpdateComment(id, body)
}

func (s *TaskActivityService) DeleteComment(id int) error {
	return s.ActivityRepo.DeleteComment(id)
}

// normalizeComment trims surrounding whitespace (inner line breaks are kept)
// and rejects an empty comment.
func normalizeComment(body string) (string, error) {
	body = strings.TrimSpace(body)
	if body == "" {
		return "", ErrEmptyComment
	}
	return body, nil
}
