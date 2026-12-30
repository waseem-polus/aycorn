package models

import (
	"encoding/json"
	"time"
)

type Project struct {
	ID    int
	Name  string
	Icon  string
	Color string
	// Pinned is derived from the pinned_project table on read. It is never
	// written through UpdateProject — pin changes go through the pinned bulk
	// endpoint so membership and pin order stay in one place.
	Pinned       bool
	Archived     bool
	Folder       int
	Workflow     int
	WorkflowName string
	// TaskCount, DoneTaskCount and ChecklistCount are derived on read (see
	// projectSelect). Like Pinned and WorkflowName they are never written
	// through UpdateProject.
	TaskCount      int
	DoneTaskCount  int
	ChecklistCount int
	TimeCreated    *time.Time
	TimeModified   *time.Time
}

type ProjectFolder struct {
	ID        int    `json:"ID"`
	Name      string `json:"Name"`
	IsDefault bool   `json:"IsDefault"`
	SortOrder int    `json:"SortOrder"`
}

type Checklist struct {
	ID           int
	Name         string
	Description  string
	Project      int
	TimeCreated  *time.Time
	TimeModified *time.Time
	IsDefault    bool
}

type StageCount struct {
	StageID int
	Count   int
}

type ChecklistDetails struct {
	Checklist
	DoneCount   int
	TotalCount  int
	Status      string
	StageCounts []StageCount
}

type TaskTypeCategory struct {
	ID        int    `json:"ID"`
	Name      string `json:"Name"`
	IsDefault bool   `json:"IsDefault"`
	SortOrder int    `json:"SortOrder"`
}

type TaskType struct {
	ID          int    `json:"ID"`
	Name        string `json:"Name"`
	Description string `json:"Description"`
	Icon        string `json:"Icon"`
	Color       string `json:"Color"`
	IsDefault   bool   `json:"IsDefault"`
	Category    int    `json:"Category"`
}

// TaskTypeGlobal augments a type with how widely it is used: ProjectCount is
// the number of distinct projects holding a task of this type.
type TaskTypeGlobal struct {
	TaskType
	ProjectCount int `json:"ProjectCount"`
	TaskCount    int `json:"TaskCount"`
}

type Task struct {
	ID                  int
	Checklist           int
	Stage               int
	Name                string
	Body                string
	TimeCreated         *time.Time
	TimeModified        *time.Time
	TimePlannedStart    *time.Time
	TimePlannedEnd      *time.Time
	HasTimePlannedStart bool
	HasTimePlannedEnd   bool
	TimeCompleted       *time.Time
	Assignee            string
	Priority            string
	Type                TaskType
}

type ChecklistTask struct {
	Task
	ChecklistName string
	// Counts of links pointing into this task, filled by listings so rows can
	// show blocker and subtask widgets without fetching each task's links.
	// Ignored on writes.
	UnresolvedBlockers int
	SubtasksDone       int
	SubtasksTotal      int
}

type TaskWithProject struct {
	ChecklistTask
	ProjectID int
}

type Workflow struct {
	ID           int
	Name         string
	Description  string
	TimeCreated  *time.Time
	TimeModified *time.Time
}

type Stage struct {
	ID           int
	Workflow     int
	Name         string
	Description  string
	Color        string
	Icon         string
	Position     int
	Type         string
	TaskCount    int
	TimeCreated  *time.Time
	TimeModified *time.Time
}

type TaskRelationshipType struct {
	ID         int    `json:"ID"`
	FromName   string `json:"FromName"`
	ToName     string `json:"ToName"`
	Behavior   string `json:"Behavior"`
	Icon       string `json:"Icon"`
	Color      string `json:"Color"`
	IsSystem   bool   `json:"IsSystem"`
	UsageCount int    `json:"UsageCount"`
}

// RelatedTask is the "other" task in a relationship, summarized from the
// queried task's perspective. It carries enough to render a task row (priority,
// stage, type) without a second fetch, since the task may live in any project.
type RelatedTask struct {
	ID            int      `json:"ID"`
	Name          string   `json:"Name"`
	ProjectID     int      `json:"ProjectID"`
	ProjectName   string   `json:"ProjectName"`
	ChecklistName string   `json:"ChecklistName"`
	Priority      string   `json:"Priority"`
	IsDone        bool     `json:"IsDone"`
	Stage         Stage    `json:"Stage"`
	Type          TaskType `json:"Type"`
}

type TaskRelationship struct {
	ID        int                  `json:"ID"`
	Type      TaskRelationshipType `json:"Type"`
	Direction string               `json:"Direction"` // "from" if the queried task is fromTask, else "to"
	Other     RelatedTask          `json:"Other"`
}

type TaskRelationshipsResult struct {
	Relationships []TaskRelationship `json:"Relationships"`
}

// TaskSchedule is one task's new planned dates in a bulk reschedule.
type TaskSchedule struct {
	ID               int    `json:"id"`
	TimePlannedStart string `json:"timePlannedStart"`
	TimePlannedEnd   string `json:"timePlannedEnd"`
}

type BulkResult struct {
	Success int `json:"success"`
	Failed  int `json:"failed"`
	Skipped int `json:"skipped"`
}

// CreateLinkedTaskResult reports a task created and linked in one step:
// the link counts plus the new task, so the client can open it.
type CreateLinkedTaskResult struct {
	BulkResult
	Task *ChecklistTask `json:"task"`
}

type TaskFacets struct {
	Assignees  []string         `json:"assignees"`
	Checklists []ChecklistFacet `json:"checklists"`
}

type ChecklistFacet struct {
	ID        int    `json:"id"`
	Name      string `json:"name"`
	ProjectID int    `json:"projectId"`
}

// SavedFilter is a named, reusable filter. Definition is the client's
// versioned filter definition, kept as raw JSON: the server validates its
// envelope but doesn't interpret it.
type SavedFilter struct {
	ID           int
	Name         string
	Definition   json.RawMessage
	Pins         []SavedFilterPin
	TimeCreated  string
	TimeModified string
}

// SavedFilterPin places a filter on one view's saved-filter bar. The view's
// board (Surface, ProjectID) and name are joined in, so clients can tell which
// board a pin belongs to without loading every board's views.
type SavedFilterPin struct {
	ViewID    int
	ViewName  string
	Surface   string
	ProjectID *int
	Position  int
}

// FilterBoard names a board: the upcoming page, or one project. Each board
// has views, and saved filters are pinned to those views.
type FilterBoard struct {
	Surface   string `json:"surface"`
	ProjectID *int   `json:"projectId"`
}

// View is a user-defined way of looking at a board's tasks: a layout Type
// (list, board, month, week), how they're grouped, and Source — the view's
// own filter, as the client's versioned definition JSON.
type View struct {
	ID           int
	Surface      string
	ProjectID    *int
	Name         string
	Icon         string
	Color        string
	Type         string
	GroupBy      *string
	GroupOptions json.RawMessage
	Source       json.RawMessage
	Sort         json.RawMessage
	Position     int
	TimeCreated  string
	TimeModified string
}

// AppSettings are the app-wide preferences. WeekStartsOn follows date-fns:
// 0 = Sunday, 1 = Monday.
type AppSettings struct {
	WeekStartsOn int `json:"weekStartsOn"`
}

// Usage is the /usage page's summary. Window stats compare the last WindowDays
// days against the WindowDays before them; the client derives trends.
type Usage struct {
	WindowDays     int
	ActiveProjects int
	NewProjects    int // non-archived projects created in the current window
	CompletedTasks UsageComparison
	OnTimeRate     UsageRate
	OpenPriority   UsagePriority
	Activity       []UsageDay
}

type UsageComparison struct {
	Current  int
	Previous int
}

// UsageRate is the share (0–100) of tasks due in a window that were completed
// by their deadline. A rate is nil when nothing was due in that window.
type UsageRate struct {
	Current        *int
	Previous       *int
	CurrentDue     int
	CurrentOnTime  int
	PreviousDue    int
	PreviousOnTime int
}

type UsagePriority struct {
	Urgent  int
	High    int
	Overdue int
}

// UsageDay is one local calendar day of activity; Date is YYYY-MM-DD.
type UsageDay struct {
	Date      string
	Created   int
	Completed int
}

// TaskActivity is one entry on a task's timeline: a comment (Kind "comment",
// text in Body) or a change event recorded by the task_activity triggers, whose
// Data snapshots the labels involved at the time of the change.
type TaskActivity struct {
	ID           int
	Task         int
	Kind         string
	Data         json.RawMessage
	Body         string
	TimeCreated  string
	TimeModified string
}
