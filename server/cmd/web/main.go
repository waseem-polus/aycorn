package main

import (
	"context"
	"database/sql"
	"fmt"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strconv"
	"syscall"
	"time"

	"github.com/pressly/goose/v3"
	"github.com/waseem-polus/aycorn/server/internal/migrations"
	"github.com/waseem-polus/aycorn/server/internal/models/repos"
	"github.com/waseem-polus/aycorn/server/internal/models/services"
	_ "modernc.org/sqlite"
)

// version is set at build time via -ldflags "-X main.version=<tag>".
// Falls back to "dev" for local builds without a tag.
var version = "dev"

// resolveDBPath returns the SQLite file path.
//
// Precedence:
//  1. $AYCORN_DB — explicit override (used by `make dev` and for ad-hoc testing
//     so dev builds don't clobber an installed user DB).
//  2. <os.UserConfigDir()>/aycorn/app.db — the default for installed binaries.
//     macOS:   ~/Library/Application Support/aycorn/app.db
//     Linux:   ~/.config/aycorn/app.db   (or $XDG_CONFIG_HOME/aycorn/app.db)
//     Windows: %AppData%\aycorn\app.db
func resolveDBPath() (string, error) {
	if p := os.Getenv("AYCORN_DB"); p != "" {
		return p, nil
	}
	cfgDir, err := os.UserConfigDir()
	if err != nil {
		return "", err
	}
	dir := filepath.Join(cfgDir, "aycorn")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return "", err
	}
	return filepath.Join(dir, "app.db"), nil
}

// resolvePort returns the port to listen on.
//
// Precedence:
//  1. --port <n> CLI flag
//  2. $AYCORN_PORT env var
//  3. Default: 8000
func resolvePort() int {
	args := os.Args[1:]
	for i, arg := range args {
		if arg == "--port" && i+1 < len(args) {
			if p, err := strconv.Atoi(args[i+1]); err == nil && p > 0 {
				return p
			}
		}
	}
	if p, err := strconv.Atoi(os.Getenv("AYCORN_PORT")); err == nil && p > 0 {
		return p
	}
	return 8000
}

// resolveHost returns the address to bind to.
//
// Precedence:
//  1. --host <addr> CLI flag
//  2. $AYCORN_HOST env var
//  3. Default: 127.0.0.1 (loopback only — not reachable from other devices)
//
// Aycorn is a localhost-only app by design; only override this if you know
// you want it reachable from other devices (e.g. binding to a Tailscale
// interface address, or "0.0.0.0" for your whole LAN).
func resolveHost() string {
	args := os.Args[1:]
	for i, arg := range args {
		if arg == "--host" && i+1 < len(args) {
			return args[i+1]
		}
	}
	if h := os.Getenv("AYCORN_HOST"); h != "" {
		return h
	}
	return "127.0.0.1"
}

// findAvailablePort tries to bind to startPort, then startPort+1, …, up to 10
// attempts. Returns the bound listener and the port it landed on.
func findAvailablePort(host string, startPort int) (net.Listener, int, error) {
	for port := startPort; port < startPort+10; port++ {
		ln, err := net.Listen("tcp", net.JoinHostPort(host, strconv.Itoa(port)))
		if err == nil {
			return ln, port, nil
		}
	}
	return nil, 0, fmt.Errorf("no available port found in range %d–%d; use --port or $AYCORN_PORT to choose a different one", startPort, startPort+9)
}

type app struct {
	projectRepo          *repos.ProjectRepo
	checklistRepo        *repos.ChecklistRepo
	workflowRepo         *repos.WorkflowRepo
	stageRepo            *repos.StageRepo
	taskTypeRepo         *repos.TaskTypeRepo
	taskTypeCategoryRepo *repos.TaskTypeCategoryRepo
	taskRelationshipRepo *repos.TaskRelationshipRepo
	projectFolderRepo    *repos.ProjectFolderRepo
	savedFilterRepo      *repos.SavedFilterRepo
	viewRepo             *repos.ViewRepo
	appSettingsRepo      *repos.AppSettingsRepo
	usageRepo            *repos.UsageRepo
	taskActivityRepo     *repos.TaskActivityRepo

	projectService          *services.ProjectService
	projectFolderService    *services.ProjectFolderService
	checklistService        *services.ChecklistService
	taskService             *services.TaskService
	workflowService         *services.WorkflowService
	stageService            *services.StageService
	taskTypeService         *services.TaskTypeService
	taskTypeCategoryService *services.TaskTypeCategoryService
	taskRelationshipService *services.TaskRelationshipService
	savedFilterService      *services.SavedFilterService
	viewService             *services.ViewService
	appSettingsService      *services.AppSettingsService
	usageService            *services.UsageService
	taskActivityService     *services.TaskActivityService
}

func main() {
	if len(os.Args) > 1 {
		switch os.Args[1] {
		case "version", "--version":
			fmt.Println(version)
			return
		case "backup":
			if err := runBackup(os.Args[2:]); err != nil {
				log.Fatal(err)
			}
			return
		case "restore":
			if err := runRestore(os.Args[2:]); err != nil {
				log.Fatal(err)
			}
			return
		}
	}

	dbPath, err := resolveDBPath()
	if err != nil {
		log.Fatal(err)
	}
	log.Printf("Using database at %s", dbPath)

	// Note whether the DB already has data before we open it, so a brand-new
	// DB's first boot doesn't trigger a useless pre-migration backup.
	dbExisted := false
	if fi, err := os.Stat(dbPath); err == nil && fi.Size() > 0 {
		dbExisted = true
	}

	db, err := sql.Open("sqlite", dbPath+"?_pragma=foreign_keys(1)&_pragma=busy_timeout(5000)&_pragma=journal_mode(WAL)")
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()
	// SQLite allows only one writer at a time; pooling multiple connections
	// just makes concurrent requests race for the write lock and fail with
	// SQLITE_BUSY. Serialize onto a single connection instead.
	db.SetMaxOpenConns(1)

	goose.SetBaseFS(migrations.Files)
	if err := goose.SetDialect("sqlite3"); err != nil {
		log.Fatal(err)
	}
	// Snapshot before applying any pending migration so an upgrade can never
	// silently lose data. Aborts startup if the snapshot fails.
	if dbExisted {
		if err := backupBeforeMigrate(db, dbPath); err != nil {
			log.Fatal(err)
		}
	}
	if err := goose.Up(db, "sql"); err != nil {
		log.Fatal(err)
	}

	projectRepo := &repos.ProjectRepo{DB: db}
	checklistRepo := &repos.ChecklistRepo{DB: db}
	taskRepo := &repos.TaskRepo{DB: db}
	workflowRepo := &repos.WorkflowRepo{DB: db}
	stageRepo := &repos.StageRepo{DB: db}
	taskTypeRepo := &repos.TaskTypeRepo{DB: db}
	taskTypeCategoryRepo := &repos.TaskTypeCategoryRepo{DB: db}
	taskRelationshipRepo := &repos.TaskRelationshipRepo{DB: db}
	projectFolderRepo := &repos.ProjectFolderRepo{DB: db}
	savedFilterRepo := &repos.SavedFilterRepo{DB: db}
	viewRepo := &repos.ViewRepo{DB: db}
	appSettingsRepo := &repos.AppSettingsRepo{DB: db}
	usageRepo := &repos.UsageRepo{DB: db}
	taskActivityRepo := &repos.TaskActivityRepo{DB: db}

	viewService := &services.ViewService{ViewRepo: viewRepo}

	projectService := &services.ProjectService{
		ViewService:   viewService,
		ProjectRepo:   projectRepo,
		TaskRepo:      taskRepo,
		ChecklistRepo: checklistRepo,
		WorkflowRepo:  workflowRepo,
		StageRepo:     stageRepo,
		FolderRepo:    projectFolderRepo,
	}
	projectFolderService := &services.ProjectFolderService{
		FolderRepo: projectFolderRepo,
	}
	checklistService := &services.ChecklistService{
		ChecklistRepo: checklistRepo,
		TaskRepo:      taskRepo,
	}
	taskService := &services.TaskService{TaskRepo: taskRepo, TaskTypeRepo: taskTypeRepo, StageRepo: stageRepo}
	workflowService := &services.WorkflowService{
		WorkflowRepo: workflowRepo,
		ProjectRepo:  projectRepo,
		StageRepo:    stageRepo,
	}
	stageService := &services.StageService{StageRepo: stageRepo}
	taskTypeService := &services.TaskTypeService{
		TaskTypeRepo: taskTypeRepo,
		CategoryRepo: taskTypeCategoryRepo,
	}
	taskTypeCategoryService := &services.TaskTypeCategoryService{
		CategoryRepo: taskTypeCategoryRepo,
	}
	taskRelationshipService := &services.TaskRelationshipService{
		TaskRelationshipRepo: taskRelationshipRepo,
		TaskRepo:             taskRepo,
		TaskTypeRepo:         taskTypeRepo,
	}

	savedFilterService := &services.SavedFilterService{SavedFilterRepo: savedFilterRepo, ViewRepo: viewRepo}
	appSettingsService := &services.AppSettingsService{SettingsRepo: appSettingsRepo}
	usageService := &services.UsageService{UsageRepo: usageRepo}
	taskActivityService := &services.TaskActivityService{ActivityRepo: taskActivityRepo}

	app := app{
		projectRepo:          projectRepo,
		checklistRepo:        checklistRepo,
		workflowRepo:         workflowRepo,
		stageRepo:            stageRepo,
		taskTypeRepo:         taskTypeRepo,
		taskTypeCategoryRepo: taskTypeCategoryRepo,
		taskRelationshipRepo: taskRelationshipRepo,
		projectFolderRepo:    projectFolderRepo,
		savedFilterRepo:      savedFilterRepo,
		viewRepo:             viewRepo,
		appSettingsRepo:      appSettingsRepo,
		usageRepo:            usageRepo,
		taskActivityRepo:     taskActivityRepo,

		projectService:          projectService,
		projectFolderService:    projectFolderService,
		checklistService:        checklistService,
		taskService:             taskService,
		workflowService:         workflowService,
		stageService:            stageService,
		taskTypeService:         taskTypeService,
		taskTypeCategoryService: taskTypeCategoryService,
		taskRelationshipService: taskRelationshipService,
		savedFilterService:      savedFilterService,
		viewService:             viewService,
		appSettingsService:      appSettingsService,
		usageService:            usageService,
		taskActivityService:     taskActivityService,
	}

	host := resolveHost()
	ln, port, err := findAvailablePort(host, resolvePort())
	if err != nil {
		log.Fatal(err)
	}

	server := http.Server{Handler: app.routes()}

	// Start the server in a goroutine so we can listen for shutdown signals.
	go func() {
		log.Printf("Listening on http://%s", net.JoinHostPort(host, strconv.Itoa(port)))
		if err := server.Serve(ln); err != nil && err != http.ErrServerClosed {
			log.Fatal(err)
		}
	}()

	// Block until SIGINT (Ctrl-C) or SIGTERM (kill / make upgrade).
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("Shutting down — waiting for in-flight requests to finish...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	if err := server.Shutdown(ctx); err != nil {
		log.Fatal("Forced shutdown:", err)
	}
	log.Println("Done")
}
