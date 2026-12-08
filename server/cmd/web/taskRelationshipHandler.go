package main

import (
	"encoding/json"
	"errors"
	"net/http"
	"strconv"

	"github.com/waseem-polus/aycorn/server/internal/models/repos"
	"github.com/waseem-polus/aycorn/server/internal/models/services"
)

func (app *app) getAllTaskRelationshipTypes(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	filters := &repos.TaskRelationshipTypeFilters{
		SearchQuery:   q.Get("search"),
		BehaviorQuery: q.Get("behavior"),
	}

	types, err := app.taskRelationshipService.GetRelationshipTypes(filters)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusOK, types)
}

type createRelationshipTypeBody struct {
	FromName string `json:"fromName"`
	ToName   string `json:"toName"`
	Behavior string `json:"behavior"`
	Icon     string `json:"icon"`
}

func (app *app) postTaskRelationshipType(w http.ResponseWriter, r *http.Request) {
	var body createRelationshipTypeBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	id, err := app.taskRelationshipService.CreateRelationshipType(body.FromName, body.ToName, body.Behavior, body.Icon)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusCreated, map[string]int{"id": id})
}

type updateRelationshipTypeBody struct {
	FromName string `json:"fromName"`
	ToName   string `json:"toName"`
	Behavior string `json:"behavior"`
	Icon     string `json:"icon"`
}

func (app *app) putTaskRelationshipType(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var body updateRelationshipTypeBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := app.taskRelationshipService.UpdateRelationshipType(id, body.FromName, body.ToName, body.Behavior, body.Icon); err != nil {
		if errors.Is(err, services.ErrTypeNotFound) {
			http.Error(w, err.Error(), http.StatusNotFound)
			return
		}
		respondErr(w, err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

type updateRelationshipTypeIconBody struct {
	Icon string `json:"icon"`
}

func (app *app) patchTaskRelationshipTypeIcon(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var body updateRelationshipTypeIconBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := app.taskRelationshipService.UpdateRelationshipTypeIcon(id, body.Icon); err != nil {
		if errors.Is(err, services.ErrTypeNotFound) {
			http.Error(w, err.Error(), http.StatusNotFound)
			return
		}
		respondErr(w, err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

type updateRelationshipTypeNamesBody struct {
	FromName string `json:"fromName"`
	ToName   string `json:"toName"`
}

func (app *app) patchTaskRelationshipTypeNames(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var body updateRelationshipTypeNamesBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := app.taskRelationshipService.UpdateRelationshipTypeNames(id, body.FromName, body.ToName); err != nil {
		if errors.Is(err, services.ErrSystemType) {
			http.Error(w, err.Error(), http.StatusForbidden)
			return
		}
		respondErr(w, err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

type bulkUpdateRelationshipTypeBehaviorBody struct {
	IDs      []int  `json:"ids"`
	Behavior string `json:"behavior"`
}

func (app *app) bulkUpdateRelationshipTypeBehavior(w http.ResponseWriter, r *http.Request) {
	defer r.Body.Close()

	var body bulkUpdateRelationshipTypeBehaviorBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	result, err := app.taskRelationshipService.BulkUpdateBehavior(body.IDs, body.Behavior)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusOK, result)
}

func (app *app) bulkDeleteRelationshipTypes(w http.ResponseWriter, r *http.Request) {
	defer r.Body.Close()

	ids := []int{}
	if err := json.NewDecoder(r.Body).Decode(&ids); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	result, err := app.taskRelationshipService.BulkDeleteRelationshipTypes(ids)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusOK, result)
}

func (app *app) deleteTaskRelationshipType(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := app.taskRelationshipService.DeleteRelationshipType(id); err != nil {
		if errors.Is(err, services.ErrSystemType) {
			http.Error(w, err.Error(), http.StatusForbidden)
			return
		}
		respondErr(w, err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (app *app) getTaskRelationships(w http.ResponseWriter, r *http.Request) {
	taskId, err := strconv.Atoi(r.PathValue("taskId"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	result, err := app.taskRelationshipService.GetTaskRelationships(taskId)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusOK, result)
}

type createRelationshipBody struct {
	FromTaskID int `json:"fromTaskId"`
	ToTaskID   int `json:"toTaskId"`
	TypeID     int `json:"typeId"`
}

func (app *app) deleteTaskRelationship(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := app.taskRelationshipService.DeleteRelationship(id); err != nil {
		respondErr(w, err)
		return
	}

	w.WriteHeader(http.StatusNoContent)
}

func (app *app) createTaskRelationship(w http.ResponseWriter, r *http.Request) {
	var body createRelationshipBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if err := app.taskRelationshipService.CreateRelationship(body.FromTaskID, body.ToTaskID, body.TypeID); err != nil {
		respondErr(w, err)
		return
	}

	w.WriteHeader(http.StatusCreated)
}

// putTaskRelationship changes a link's type and/or direction. The body names
// the link's tasks and type as they should be afterwards.
func (app *app) putTaskRelationship(w http.ResponseWriter, r *http.Request) {
	defer r.Body.Close()

	id, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	var body createRelationshipBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	newID, err := app.taskRelationshipService.ChangeRelationship(id, body.FromTaskID, body.ToTaskID, body.TypeID)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusOK, map[string]int64{"id": newID})
}

type bulkCreateRelationshipBody struct {
	TypeID       int    `json:"typeId"`
	Direction    string `json:"direction"`
	TargetTaskID int    `json:"targetTaskId"`
	TaskIDs      []int  `json:"taskIds"`
}

func (app *app) bulkCreateTaskRelationships(w http.ResponseWriter, r *http.Request) {
	defer r.Body.Close()

	var body bulkCreateRelationshipBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if body.Direction != "from" && body.Direction != "to" {
		http.Error(w, "direction must be \"from\" or \"to\"", http.StatusBadRequest)
		return
	}

	result, err := app.taskRelationshipService.BulkCreateRelationships(body.TypeID, body.Direction, body.TargetTaskID, body.TaskIDs)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusOK, result)
}

type createLinkedTaskBody struct {
	ProjectID int    `json:"projectId"`
	Name      string `json:"name"`
	TypeID    int    `json:"typeId"`
	Direction string `json:"direction"`
	TaskIDs   []int  `json:"taskIds"`
}

func (app *app) createLinkedTask(w http.ResponseWriter, r *http.Request) {
	defer r.Body.Close()

	var body createLinkedTaskBody
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	if body.Direction != "from" && body.Direction != "to" {
		http.Error(w, "direction must be \"from\" or \"to\"", http.StatusBadRequest)
		return
	}

	result, err := app.taskRelationshipService.CreateLinkedTask(body.ProjectID, body.Name, body.TypeID, body.Direction, body.TaskIDs)
	if err != nil {
		respondErr(w, err)
		return
	}

	writeJSON(w, http.StatusCreated, result)
}
