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

func init() {
	gin.SetMode(gin.TestMode)
}

func TestGetAllGroups_Success(t *testing.T) {
	mock := &MockQuerier{
		GetAllGroupsFunc: func(ctx context.Context) ([]sqlc.Group, error) {
			return []sqlc.Group{
				{ID: 1, Name: "Group A"},
				{ID: 2, Name: "Group B"},
			}, nil
		},
	}

	router := gin.New()
	router.GET("/groups", services.GetAllGroups(mock))

	req := httptest.NewRequest(http.MethodGet, "/groups", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d", w.Code)
	}

	var groups []sqlc.Group
	if err := json.Unmarshal(w.Body.Bytes(), &groups); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if len(groups) != 2 {
		t.Fatalf("expected 2 groups, got: %d", len(groups))
	}
	if groups[0].Name != "Group A" || groups[1].Name != "Group B" {
		t.Fatalf("unexpected groups returned: %+v", groups)
	}
}

func TestGetAllGroups_Error(t *testing.T) {
	mock := &MockQuerier{
		GetAllGroupsFunc: func(ctx context.Context) ([]sqlc.Group, error) {
			return nil, errors.New("db error")
		},
	}

	router := gin.New()
	router.GET("/groups", services.GetAllGroups(mock))

	req := httptest.NewRequest(http.MethodGet, "/groups", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("expected status 500, got: %d", w.Code)
	}
}

func TestCreateGroup_Success(t *testing.T) {
	mock := &MockQuerier{
		CreateGroupFunc: func(ctx context.Context, name string) (sqlc.Group, error) {
			if name != "New Group" {
				t.Fatalf("expected name 'New Group', got '%s'", name)
			}
			return sqlc.Group{ID: 10, Name: name}, nil
		},
	}

	router := gin.New()
	router.POST("/groups", services.CreateGroup(mock))

	body, _ := json.Marshal(map[string]string{"name": "New Group"})
	req := httptest.NewRequest(http.MethodPost, "/groups", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("expected status 201 Created, got: %d", w.Code)
	}

	var created sqlc.Group
	if err := json.Unmarshal(w.Body.Bytes(), &created); err != nil {
		t.Fatalf("failed to decode created group: %v", err)
	}
	if created.ID != 10 || created.Name != "New Group" {
		t.Fatalf("unexpected group: %+v", created)
	}
}

func TestCreateGroup_ValidationMissingName(t *testing.T) {
	mock := &MockQuerier{}

	router := gin.New()
	router.POST("/groups", services.CreateGroup(mock))

	body, _ := json.Marshal(map[string]string{})
	req := httptest.NewRequest(http.MethodPost, "/groups", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}
