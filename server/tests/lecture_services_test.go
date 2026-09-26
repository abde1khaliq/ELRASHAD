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

func TestGetGroupLectures_Success(t *testing.T) {
	mock := &MockQuerier{
		GetAllLecturesFunc: func(ctx context.Context, groupID int32) ([]sqlc.Lecture, error) {
			if groupID != 7 {
				t.Fatalf("expected groupID 7, got %d", groupID)
			}
			return []sqlc.Lecture{
				{
					ID:        1,
					GroupID:   7,
					Name:      pgtype.Text{String: "Lecture 1: Intro", Valid: true},
					QuizTotal: pgtype.Int4{Int32: 10, Valid: true},
				},
			}, nil
		},
	}

	router := gin.New()
	router.GET("/groups/:id/lectures", services.GetGroupLectures(mock))

	req := httptest.NewRequest(http.MethodGet, "/groups/7/lectures", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d", w.Code)
	}

	var list []sqlc.Lecture
	if err := json.Unmarshal(w.Body.Bytes(), &list); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}
	if len(list) != 1 || list[0].Name.String != "Lecture 1: Intro" {
		t.Fatalf("unexpected lectures: %+v", list)
	}
}

func TestGetGroupLectures_DBError(t *testing.T) {
	mock := &MockQuerier{
		GetAllLecturesFunc: func(ctx context.Context, groupID int32) ([]sqlc.Lecture, error) {
			return nil, errors.New("db query failure")
		},
	}

	router := gin.New()
	router.GET("/groups/:id/lectures", services.GetGroupLectures(mock))

	req := httptest.NewRequest(http.MethodGet, "/groups/7/lectures", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusInternalServerError {
		t.Fatalf("expected status 500 Internal Server Error, got: %d", w.Code)
	}
}

func TestGetGroupLectures_InvalidID(t *testing.T) {
	mock := &MockQuerier{}

	router := gin.New()
	router.GET("/groups/:id/lectures", services.GetGroupLectures(mock))

	req := httptest.NewRequest(http.MethodGet, "/groups/abc/lectures", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}

func TestCreateLecture_Success(t *testing.T) {
	mock := &MockQuerier{
		CreateLectureFunc: func(ctx context.Context, arg sqlc.CreateLectureParams) (sqlc.Lecture, error) {
			if arg.GroupID != 4 {
				t.Fatalf("expected group ID 4, got: %d", arg.GroupID)
			}
			if !arg.Name.Valid || arg.Name.String != "Linear Algebra" {
				t.Fatalf("expected name 'Linear Algebra', got: %+v", arg.Name)
			}
			if !arg.QuizTotal.Valid || arg.QuizTotal.Int32 != 20 {
				t.Fatalf("expected quiz total 20, got: %+v", arg.QuizTotal)
			}
			return sqlc.Lecture{
				ID:        1,
				GroupID:   arg.GroupID,
				Name:      arg.Name,
				QuizTotal: arg.QuizTotal,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/groups/:id/lectures", services.CreateLecture(mock))

	payload := map[string]interface{}{
		"name":       "Linear Algebra",
		"quiz_total": 20,
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/groups/4/lectures", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("expected status 201 Created, got: %d (body: %s)", w.Code, w.Body.String())
	}
}

func TestUpdateLectureQuizTotal_Success(t *testing.T) {
	mock := &MockQuerier{
		UpdateLectureQuizTotalFunc: func(ctx context.Context, arg sqlc.UpdateLectureQuizTotalParams) (sqlc.Lecture, error) {
			if arg.ID != 12 {
				t.Fatalf("expected lecture ID 12, got: %d", arg.ID)
			}
			if !arg.QuizTotal.Valid || arg.QuizTotal.Int32 != 15 {
				t.Fatalf("expected quiz total 15, got: %+v", arg.QuizTotal)
			}
			return sqlc.Lecture{
				ID:        arg.ID,
				QuizTotal: arg.QuizTotal,
			}, nil
		},
	}

	router := gin.New()
	router.PATCH("/lectures/:id/quiz-total", services.UpdateLectureQuizTotal(mock))

	payload := map[string]interface{}{
		"quiz_total": 15,
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPatch, "/lectures/12/quiz-total", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d", w.Code)
	}
}

func TestGetLectureRecords_Success(t *testing.T) {
	mock := &MockQuerier{
		GetStudentLectureRecordsByLectureIdFunc: func(ctx context.Context, lectureID int32) ([]sqlc.StudentLectureRecord, error) {
			if lectureID != 9 {
				t.Fatalf("expected lecture ID 9, got %d", lectureID)
			}
			return []sqlc.StudentLectureRecord{
				{
					ID:         1,
					LectureID:  9,
					StudentID:  101,
					Attendance: pgtype.Text{String: "Present", Valid: true},
					Quiz:       pgtype.Int4{Int32: 8, Valid: true},
					Homework:   pgtype.Int4{Int32: 95, Valid: true},
				},
			}, nil
		},
	}

	router := gin.New()
	router.GET("/lectures/:id/records", services.GetLectureRecords(mock))

	req := httptest.NewRequest(http.MethodGet, "/lectures/9/records", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d", w.Code)
	}

	var records []sqlc.StudentLectureRecord
	if err := json.Unmarshal(w.Body.Bytes(), &records); err != nil {
		t.Fatalf("failed to decode records: %v", err)
	}
	if len(records) != 1 || records[0].StudentID != 101 {
		t.Fatalf("unexpected records: %+v", records)
	}
}

func TestCreateLectureRecord_InsertNew(t *testing.T) {
	createdCalled := false
	mock := &MockQuerier{
		GetStudentRecordByLectureAndStudentFunc: func(ctx context.Context, arg sqlc.GetStudentRecordByLectureAndStudentParams) (sqlc.StudentLectureRecord, error) {
			return sqlc.StudentLectureRecord{}, pgx.ErrNoRows
		},
		CreateStudentLectureRecordFunc: func(ctx context.Context, arg sqlc.CreateStudentLectureRecordParams) (sqlc.StudentLectureRecord, error) {
			createdCalled = true
			if arg.LectureID != 9 || arg.StudentID != 101 {
				t.Fatalf("unexpected params: %+v", arg)
			}
			return sqlc.StudentLectureRecord{
				ID:         1,
				LectureID:  arg.LectureID,
				StudentID:  arg.StudentID,
				Attendance: arg.Attendance,
				Quiz:       arg.Quiz,
				Homework:   arg.Homework,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/lectures/:id/records", services.CreateLectureRecord(mock))

	att := "Present"
	quiz := 9
	hw := 85
	payload := map[string]interface{}{
		"student_id": 101,
		"attendance": att,
		"quiz":       quiz,
		"homework":   hw,
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/lectures/9/records", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("expected status 201 Created, got: %d (body: %s)", w.Code, w.Body.String())
	}
	if !createdCalled {
		t.Fatal("expected CreateStudentLectureRecord to be called")
	}
}

func TestCreateLectureRecord_UpdateExisting(t *testing.T) {
	updatedCalled := false
	mock := &MockQuerier{
		GetStudentRecordByLectureAndStudentFunc: func(ctx context.Context, arg sqlc.GetStudentRecordByLectureAndStudentParams) (sqlc.StudentLectureRecord, error) {
			return sqlc.StudentLectureRecord{
				ID:         1,
				LectureID:  9,
				StudentID:  101,
				Attendance: pgtype.Text{String: "Late", Valid: true},
				Quiz:       pgtype.Int4{Int32: 5, Valid: true},
				Homework:   pgtype.Int4{Int32: 70, Valid: true},
			}, nil
		},
		UpdateStudentLectureRecordFunc: func(ctx context.Context, arg sqlc.UpdateStudentLectureRecordParams) (sqlc.StudentLectureRecord, error) {
			updatedCalled = true
			if arg.LectureID != 9 || arg.StudentID != 101 {
				t.Fatalf("unexpected update params: %+v", arg)
			}
			if !arg.Attendance.Valid || arg.Attendance.String != "Present" {
				t.Fatalf("expected updated attendance 'Present', got: %+v", arg.Attendance)
			}
			// Quiz was not provided in request, so it should retain existing value 5
			if !arg.Quiz.Valid || arg.Quiz.Int32 != 5 {
				t.Fatalf("expected preserved quiz 5, got: %+v", arg.Quiz)
			}
			return sqlc.StudentLectureRecord{
				ID:         1,
				LectureID:  arg.LectureID,
				StudentID:  arg.StudentID,
				Attendance: arg.Attendance,
				Quiz:       arg.Quiz,
				Homework:   arg.Homework,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/lectures/:id/records", services.CreateLectureRecord(mock))

	payload := map[string]interface{}{
		"student_id": 101,
		"attendance": "Present",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/lectures/9/records", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d (body: %s)", w.Code, w.Body.String())
	}
	if !updatedCalled {
		t.Fatal("expected UpdateStudentLectureRecord to be called")
	}
}
