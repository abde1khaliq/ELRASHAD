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

func setupStudentTestRouter(queries sqlc.Querier) *gin.Engine {
	r := gin.New()
	r.GET("/groups/:id/students", services.GetGroupStudents(queries))
	r.POST("/groups/:id/students", services.CreateStudent(queries))
	r.POST("/students", services.CreateStudent(queries))
	return r
}

func TestGetGroupStudents_Success(t *testing.T) {
	mock := &MockQuerier{
		GetStudentsByGroupIdFn: func(ctx context.Context, groupID int32) ([]sqlc.Student, error) {
			if groupID != 5 {
				t.Errorf("expected groupID 5, got %d", groupID)
			}
			return []sqlc.Student{
				{
					ID:          1,
					Username:    "Ahmed",
					GroupID:     5,
					Code:        pgtype.Int4{Int32: 1042, Valid: true},
					PhoneNumber: pgtype.Text{String: "01021901638", Valid: true},
				},
				{
					ID:          2,
					Username:    "Sara",
					GroupID:     5,
					Code:        pgtype.Int4{Valid: false},
					PhoneNumber: pgtype.Text{Valid: false},
				},
			}, nil
		},
	}

	router := setupStudentTestRouter(mock)
	req, _ := http.NewRequest(http.MethodGet, "/groups/5/students", nil)
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d; body: %s", rec.Code, rec.Body.String())
	}

	var students []sqlc.Student
	if err := json.Unmarshal(rec.Body.Bytes(), &students); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if len(students) != 2 {
		t.Errorf("expected 2 students, got %d", len(students))
	}
	if students[0].Username != "Ahmed" || students[1].Username != "Sara" {
		t.Errorf("unexpected students data: %+v", students)
	}
}

func TestGetGroupStudents_InvalidGroupID(t *testing.T) {
	mock := &MockQuerier{}
	router := setupStudentTestRouter(mock)

	req, _ := http.NewRequest(http.MethodGet, "/groups/abc/students", nil)
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 for non-numeric group id, got %d", rec.Code)
	}
}

func TestGetGroupStudents_DBError(t *testing.T) {
	mock := &MockQuerier{
		GetStudentsByGroupIdFn: func(ctx context.Context, groupID int32) ([]sqlc.Student, error) {
			return nil, errors.New("query failed")
		},
	}

	router := setupStudentTestRouter(mock)
	req, _ := http.NewRequest(http.MethodGet, "/groups/1/students", nil)
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Errorf("expected status 500 for db error, got %d", rec.Code)
	}
}

func TestCreateStudent_WithURLParam(t *testing.T) {
	mock := &MockQuerier{
		CreateStudentFn: func(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error) {
			if arg.Username != "John" || arg.GroupID != 10 {
				t.Errorf("unexpected params: %+v", arg)
			}
			return sqlc.Student{
				ID:          1,
				Username:    arg.Username,
				GroupID:     arg.GroupID,
				Code:        arg.Code,
				PhoneNumber: arg.PhoneNumber,
			}, nil
		},
	}

	router := setupStudentTestRouter(mock)
	body, _ := json.Marshal(map[string]interface{}{
		"username": "John",
	})
	req, _ := http.NewRequest(http.MethodPost, "/groups/10/students", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("expected status 201, got %d; body: %s", rec.Code, rec.Body.String())
	}

	var student sqlc.Student
	if err := json.Unmarshal(rec.Body.Bytes(), &student); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if student.Username != "John" || student.GroupID != 10 {
		t.Errorf("unexpected student data: %+v", student)
	}
}

func TestCreateStudent_WithBodyGroupIDCodeAndPhone(t *testing.T) {
	mock := &MockQuerier{
		CreateStudentFn: func(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error) {
			if arg.Username != "Jane" || arg.GroupID != 20 || !arg.Code.Valid || arg.Code.Int32 != 1042 || !arg.PhoneNumber.Valid || arg.PhoneNumber.String != "01021901638" {
				t.Errorf("unexpected params: %+v", arg)
			}
			return sqlc.Student{
				ID:          2,
				Username:    arg.Username,
				GroupID:     arg.GroupID,
				Code:        arg.Code,
				PhoneNumber: arg.PhoneNumber,
			}, nil
		},
	}

	router := setupStudentTestRouter(mock)
	body, _ := json.Marshal(map[string]interface{}{
		"username":     "Jane",
		"group_id":     20,
		"code":         1042,
		"phone_number": "01021901638",
	})
	req, _ := http.NewRequest(http.MethodPost, "/students", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("expected status 201, got %d; body: %s", rec.Code, rec.Body.String())
	}
}

func TestCreateStudent_MissingGroupID(t *testing.T) {
	mock := &MockQuerier{}
	router := setupStudentTestRouter(mock)

	body, _ := json.Marshal(map[string]interface{}{
		"username": "NoGroupStudent",
	})
	req, _ := http.NewRequest(http.MethodPost, "/students", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 when group_id is missing, got %d", rec.Code)
	}
}

func TestCreateStudent_InvalidJSON(t *testing.T) {
	mock := &MockQuerier{}
	router := setupStudentTestRouter(mock)

	req, _ := http.NewRequest(http.MethodPost, "/students", bytes.NewBufferString("not valid json"))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 for invalid json, got %d", rec.Code)
	}
}

func TestCreateStudent_DBError(t *testing.T) {
	mock := &MockQuerier{
		CreateStudentFn: func(ctx context.Context, arg sqlc.CreateStudentParams) (sqlc.Student, error) {
			return sqlc.Student{}, errors.New("foreign key violation")
		},
	}

	router := setupStudentTestRouter(mock)
	body, _ := json.Marshal(map[string]interface{}{
		"username": "ErrorStudent",
		"group_id": 999,
	})
	req, _ := http.NewRequest(http.MethodPost, "/students", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Errorf("expected status 500 for db error, got %d", rec.Code)
	}
}
