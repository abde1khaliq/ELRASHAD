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
	"github.com/jackc/pgx/v5/pgtype"
)

func TestGetGroupStudents_Success(t *testing.T) {
	mock := &MockQuerier{
		GetStudentsByGroupIdFunc: func(ctx context.Context, groupID int32) ([]sqlc.Student, error) {
			if groupID != 5 {
				t.Fatalf("expected groupID 5, got %d", groupID)
			}
			return []sqlc.Student{
				{ID: 1, GroupID: 5, Username: "Alice", Code: pgtype.Int4{Int32: 101, Valid: true}},
				{ID: 2, GroupID: 5, Username: "Bob", Code: pgtype.Int4{Int32: 102, Valid: true}},
			}, nil
		},
	}

	router := gin.New()
	router.GET("/groups/:id/students", services.GetGroupStudents(mock))

	req := httptest.NewRequest(http.MethodGet, "/groups/5/students", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d", w.Code)
	}

	var students []sqlc.Student
	if err := json.Unmarshal(w.Body.Bytes(), &students); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}
	if len(students) != 2 || students[0].Username != "Alice" {
		t.Fatalf("unexpected students: %+v", students)
	}
}

func TestGetGroupStudents_InvalidID(t *testing.T) {
	mock := &MockQuerier{}

	router := gin.New()
	router.GET("/groups/:id/students", services.GetGroupStudents(mock))

	req := httptest.NewRequest(http.MethodGet, "/groups/invalid-id/students", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}

func TestCreateStudent_Success(t *testing.T) {
	mock := &MockQuerier{
		CreateStudentFunc: func(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error) {
			if arg.GroupID != 3 {
				t.Fatalf("expected group ID 3, got: %d", arg.GroupID)
			}
			if arg.Username != "John Doe" {
				t.Fatalf("expected username 'John Doe', got: %s", arg.Username)
			}
			if !arg.Code.Valid || arg.Code.Int32 != 777 {
				t.Fatalf("expected code 777, got: %+v", arg.Code)
			}
			if !arg.PhoneNumber.Valid || arg.PhoneNumber.String != "+123456789" {
				t.Fatalf("expected phone '+123456789', got: %+v", arg.PhoneNumber)
			}
			return sqlc.Student{
				ID:          1,
				GroupID:     arg.GroupID,
				Username:    arg.Username,
				Code:        arg.Code,
				PhoneNumber: arg.PhoneNumber,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/groups/:id/students", services.CreateStudent(mock))

	payload := map[string]interface{}{
		"username":     "John Doe",
		"code":         777,
		"phone_number": "+123456789",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/groups/3/students", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("expected status 201 Created, got: %d (body: %s)", w.Code, w.Body.String())
	}
}

func TestCreateStudent_MissingUsername(t *testing.T) {
	mock := &MockQuerier{}

	router := gin.New()
	router.POST("/groups/:id/students", services.CreateStudent(mock))

	payload := map[string]interface{}{
		"code": 100,
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/groups/3/students", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}

func TestCreateStudent_DBError(t *testing.T) {
	mock := &MockQuerier{
		CreateStudentFunc: func(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error) {
			return sqlc.Student{}, errors.New("unique constraint violation")
		},
	}

	router := gin.New()
	router.POST("/groups/:id/students", services.CreateStudent(mock))

	payload := map[string]interface{}{
		"username": "Duplicate",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/groups/3/students", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("expected status 500, got: %d", w.Code)
	}
}
