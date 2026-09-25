package tests

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/services"
	"github.com/gin-gonic/gin"
)

func setupGroupTestRouter(queries sqlc.Querier) *gin.Engine {
	r := gin.New()
	r.GET("/groups", services.GetAllGroups(queries))
	r.POST("/groups", services.CreateGroup(queries))
	return r
}

func TestGetAllGroups_Success(t *testing.T) {
	mock := &MockQuerier{
		GetAllGroupsFn: func(ctx context.Context) ([]sqlc.Group, error) {
			return []sqlc.Group{
				{ID: 1, Name: "Tuesday Group"},
				{ID: 2, Name: "Monday Group"},
			}, nil
		},
	}

	router := setupGroupTestRouter(mock)
	req, _ := http.NewRequest(http.MethodGet, "/groups", nil)
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d; body: %s", rec.Code, rec.Body.String())
	}

	var groups []sqlc.Group
	if err := json.Unmarshal(rec.Body.Bytes(), &groups); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if len(groups) != 2 {
		t.Errorf("expected 2 groups, got %d", len(groups))
	}
	if groups[0].Name != "Tuesday Group" || groups[1].Name != "Monday Group" {
		t.Errorf("unexpected groups content: %+v", groups)
	}
}

func TestGetAllGroups_DBError(t *testing.T) {
	mock := &MockQuerier{
		GetAllGroupsFn: func(ctx context.Context) ([]sqlc.Group, error) {
			return nil, errors.New("db connection failed")
		},
	}

	router := setupGroupTestRouter(mock)
	req, _ := http.NewRequest(http.MethodGet, "/groups", nil)
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Errorf("expected status 500, got %d", rec.Code)
	}
}

func TestCreateGroup_Success(t *testing.T) {
	mock := &MockQuerier{
		CreateGroupFn: func(ctx context.Context, name string) (sqlc.Group, error) {
			if name != "Physics Group" {
				t.Errorf("expected name 'Physics Group', got %s", name)
			}
			return sqlc.Group{
				ID:   3,
				Name: name,
			}, nil
		},
	}

	router := setupGroupTestRouter(mock)
	body, _ := json.Marshal(map[string]string{
		"name": "Physics Group",
	})
	req, _ := http.NewRequest(http.MethodPost, "/groups", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("expected status 201, got %d; body: %s", rec.Code, rec.Body.String())
	}

	var group sqlc.Group
	if err := json.Unmarshal(rec.Body.Bytes(), &group); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if group.ID != 3 || group.Name != "Physics Group" {
		t.Errorf("unexpected group data: %+v", group)
	}
}

func TestCreateGroup_InvalidJSON(t *testing.T) {
	mock := &MockQuerier{}
	router := setupGroupTestRouter(mock)

	// Missing name field
	body, _ := json.Marshal(map[string]string{})
	req, _ := http.NewRequest(http.MethodPost, "/groups", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 for empty body, got %d", rec.Code)
	}
}

func TestCreateGroup_DBError(t *testing.T) {
	mock := &MockQuerier{
		CreateGroupFn: func(ctx context.Context, name string) (sqlc.Group, error) {
			return sqlc.Group{}, errors.New("unique constraint violation")
		},
	}

	router := setupGroupTestRouter(mock)
	body, _ := json.Marshal(map[string]string{
		"name": "Existing Group",
	})
	req, _ := http.NewRequest(http.MethodPost, "/groups", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Errorf("expected status 500 for db error, got %d", rec.Code)
	}
}
