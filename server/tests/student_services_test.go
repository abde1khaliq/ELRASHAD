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
	"github.com/jackc/pgx/v5"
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
			if !arg.ParentPhone1.Valid || arg.ParentPhone1.String != "01011111111" {
				t.Fatalf("expected parent_phone_1 '01011111111', got: %+v", arg.ParentPhone1)
			}
			if !arg.ParentPhone2.Valid || arg.ParentPhone2.String != "01022222222" {
				t.Fatalf("expected parent_phone_2 '01022222222', got: %+v", arg.ParentPhone2)
			}
			return sqlc.Student{
				ID:           1,
				GroupID:      arg.GroupID,
				Username:     arg.Username,
				Code:         arg.Code,
				PhoneNumber:  arg.PhoneNumber,
				ParentPhone1: arg.ParentPhone1,
				ParentPhone2: arg.ParentPhone2,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/groups/:id/students", services.CreateStudent(mock))

	payload := map[string]interface{}{
		"username":       "John Doe",
		"code":           777,
		"phone_number":   "+123456789",
		"parent_phone_1": "01011111111",
		"parent_phone_2": "01022222222",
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

func TestUpdateStudent_Success(t *testing.T) {
	mock := &MockQuerier{
		UpdateStudentFunc: func(ctx context.Context, arg sqlc.UpdateStudentParams) (sqlc.Student, error) {
			if arg.ID != 42 {
				t.Fatalf("expected student ID 42, got %d", arg.ID)
			}
			if arg.Username != "Jane Doe Updated" {
				t.Fatalf("expected username 'Jane Doe Updated', got: %s", arg.Username)
			}
			if !arg.Code.Valid || arg.Code.Int32 != 999 {
				t.Fatalf("expected code 999, got: %+v", arg.Code)
			}
			if !arg.PhoneNumber.Valid || arg.PhoneNumber.String != "01000000000" {
				t.Fatalf("expected phone '01000000000', got: %+v", arg.PhoneNumber)
			}
			if !arg.ParentPhone1.Valid || arg.ParentPhone1.String != "01111111111" {
				t.Fatalf("expected parent_phone_1 '01111111111', got: %+v", arg.ParentPhone1)
			}
			if !arg.ParentPhone2.Valid || arg.ParentPhone2.String != "01222222222" {
				t.Fatalf("expected parent_phone_2 '01222222222', got: %+v", arg.ParentPhone2)
			}
			return sqlc.Student{
				ID:           arg.ID,
				GroupID:      1,
				Username:     arg.Username,
				Code:         arg.Code,
				PhoneNumber:  arg.PhoneNumber,
				ParentPhone1: arg.ParentPhone1,
				ParentPhone2: arg.ParentPhone2,
			}, nil
		},
	}

	router := gin.New()
	router.PUT("/students/:id", services.UpdateStudent(mock))

	payload := map[string]interface{}{
		"username":       "Jane Doe Updated",
		"code":           999,
		"phone_number":   "01000000000",
		"parent_phone_1": "01111111111",
		"parent_phone_2": "01222222222",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPut, "/students/42", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d (body: %s)", w.Code, w.Body.String())
	}

	var updated sqlc.Student
	if err := json.Unmarshal(w.Body.Bytes(), &updated); err != nil {
		t.Fatalf("failed to parse json response: %v", err)
	}
	if updated.Username != "Jane Doe Updated" || updated.ID != 42 {
		t.Fatalf("unexpected updated student: %+v", updated)
	}
}

func TestUpdateStudent_NestedRoute_Success(t *testing.T) {
	mock := &MockQuerier{
		UpdateStudentFunc: func(ctx context.Context, arg sqlc.UpdateStudentParams) (sqlc.Student, error) {
			if arg.ID != 88 {
				t.Fatalf("expected student ID 88, got %d", arg.ID)
			}
			return sqlc.Student{
				ID:       arg.ID,
				Username: arg.Username,
			}, nil
		},
	}

	router := gin.New()
	router.PUT("/groups/:id/students/:student_id", services.UpdateStudent(mock))

	payload := map[string]interface{}{
		"username": "Updated In Group",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPut, "/groups/1/students/88", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d", w.Code)
	}
}

func TestUpdateStudent_InvalidID(t *testing.T) {
	mock := &MockQuerier{}

	router := gin.New()
	router.PUT("/students/:id", services.UpdateStudent(mock))

	payload := map[string]interface{}{
		"username": "Test",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPut, "/students/invalid-id", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}

func TestUpdateStudent_MissingUsername(t *testing.T) {
	mock := &MockQuerier{}

	router := gin.New()
	router.PUT("/students/:id", services.UpdateStudent(mock))

	payload := map[string]interface{}{
		"phone_number": "01000000000",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPut, "/students/10", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}

func TestUpdateStudent_NotFound(t *testing.T) {
	mock := &MockQuerier{
		UpdateStudentFunc: func(ctx context.Context, arg sqlc.UpdateStudentParams) (sqlc.Student, error) {
			return sqlc.Student{}, pgx.ErrNoRows
		},
	}

	router := gin.New()
	router.PUT("/students/:id", services.UpdateStudent(mock))

	payload := map[string]interface{}{
		"username": "Non-existent",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPut, "/students/9999", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusNotFound {
		t.Fatalf("expected status 404 Not Found, got: %d", w.Code)
	}
}

func TestUpdateStudent_DBError(t *testing.T) {
	mock := &MockQuerier{
		UpdateStudentFunc: func(ctx context.Context, arg sqlc.UpdateStudentParams) (sqlc.Student, error) {
			return sqlc.Student{}, errors.New("db connection failed")
		},
	}

	router := gin.New()
	router.PUT("/students/:id", services.UpdateStudent(mock))

	payload := map[string]interface{}{
		"username": "Error Student",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPut, "/students/10", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("expected status 500, got: %d", w.Code)
	}
}
