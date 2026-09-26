package services

import (
	"net/http"
	"strconv"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgtype"
)

type createLectureRequest struct {
	Name      string `json:"name" binding:"required,min=1,max=200"`
	GroupID   int32  `json:"group_id"`
	QuizTotal *int32 `json:"quiz_total" binding:"omitempty,min=0"`
}

func GetGroupLectures(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		UnparsedGroupID, err := strconv.ParseInt(ctx.Param("id"), 10, 32)
		if err != nil || UnparsedGroupID <= 0 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid group id"})
			return
		}
		groupId := int32(UnparsedGroupID)
		lectures, err := queries.GetAllLectures(ctx.Request.Context(), groupId)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "failed to retrieve group lectures"})
			return
		}

		ctx.JSON(http.StatusOK, lectures)
	}
}

func CreateLecture(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form createLectureRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "name is required"})
			return
		}

		groupID := form.GroupID
		if paramID := ctx.Param("id"); paramID != "" {
			parsedID, err := strconv.ParseInt(paramID, 10, 32)
			if err != nil || parsedID <= 0 {
				ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid group id"})
				return
			}
			groupID = int32(parsedID)
		}

		if groupID <= 0 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "group_id is required"})
			return
		}

		var nameVal pgtype.Text
		if form.Name != "" {
			nameVal = pgtype.Text{String: form.Name, Valid: true}
		}

		var quizTotalVal pgtype.Int4
		if form.QuizTotal != nil {
			quizTotalVal = pgtype.Int4{Int32: *form.QuizTotal, Valid: true}
		}

		lecture, err := queries.CreateLecture(ctx.Request.Context(), sqlc.CreateLectureParams{
			GroupID:   groupID,
			Name:      nameVal,
			QuizTotal: quizTotalVal,
		})
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not create lecture"})
			return
		}

		ctx.JSON(http.StatusCreated, lecture)
	}
}

type updateQuizTotalRequest struct {
	QuizTotal *int32 `json:"quiz_total" binding:"omitempty,min=0"`
}

func UpdateLectureQuizTotal(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		unparsedLectureID, err := strconv.ParseInt(ctx.Param("id"), 10, 32)
		if err != nil || unparsedLectureID <= 0 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid lecture id"})
			return
		}
		lectureID := int32(unparsedLectureID)

		var form updateQuizTotalRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid payload"})
			return
		}

		var quizTotalVal pgtype.Int4
		if form.QuizTotal != nil {
			quizTotalVal = pgtype.Int4{Int32: *form.QuizTotal, Valid: true}
		}

		lecture, err := queries.UpdateLectureQuizTotal(ctx.Request.Context(), sqlc.UpdateLectureQuizTotalParams{
			ID:        lectureID,
			QuizTotal: quizTotalVal,
		})
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not update quiz total"})
			return
		}

		ctx.JSON(http.StatusOK, lecture)
	}
}

type createStudentLectureRecordRequest struct {
	StudentID  int32   `json:"student_id" binding:"required,min=1"`
	Homework   *int32  `json:"homework" binding:"omitempty,min=0,max=100"`
	Quiz       *int32  `json:"quiz" binding:"omitempty,min=0"`
	Attendance *string `json:"attendance" binding:"omitempty,oneof=Present Late Absent Excused"`
}

func GetLectureRecords(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		unparsedLectureID, err := strconv.ParseInt(ctx.Param("id"), 10, 32)
		if err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid lecture id"})
			return
		}
		lectureID := int32(unparsedLectureID)
		records, err := queries.GetStudentLectureRecordsByLectureId(ctx.Request.Context(), lectureID)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "failed to retrieve lecture records"})
			return
		}

		ctx.JSON(http.StatusOK, records)
	}
}

func CreateLectureRecord(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		unparsedLectureID, err := strconv.ParseInt(ctx.Param("id"), 10, 32)
		if err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid lecture id"})
			return
		}
		lectureID := int32(unparsedLectureID)

		var form createStudentLectureRecordRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid record data"})
			return
		}

		existingRecord, err := queries.GetStudentRecordByLectureAndStudent(ctx.Request.Context(), sqlc.GetStudentRecordByLectureAndStudentParams{
			LectureID: lectureID,
			StudentID: form.StudentID,
		})

		if err == nil {
			hwVal := existingRecord.Homework
			if form.Homework != nil {
				hwVal = pgtype.Int4{Int32: *form.Homework, Valid: true}
			}

			quizVal := existingRecord.Quiz
			if form.Quiz != nil {
				quizVal = pgtype.Int4{Int32: *form.Quiz, Valid: true}
			}

			attVal := existingRecord.Attendance
			if form.Attendance != nil {
				attVal = pgtype.Text{String: *form.Attendance, Valid: true}
			}

			updated, err := queries.UpdateStudentLectureRecord(ctx.Request.Context(), sqlc.UpdateStudentLectureRecordParams{
				LectureID:  lectureID,
				StudentID:  form.StudentID,
				Homework:   hwVal,
				Quiz:       quizVal,
				Attendance: attVal,
			})
			if err != nil {
				ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not update lecture record"})
				return
			}
			ctx.JSON(http.StatusOK, updated)
			return
		}

		var hwVal pgtype.Int4
		if form.Homework != nil {
			hwVal = pgtype.Int4{Int32: *form.Homework, Valid: true}
		}

		var quizVal pgtype.Int4
		if form.Quiz != nil {
			quizVal = pgtype.Int4{Int32: *form.Quiz, Valid: true}
		}

		var attVal pgtype.Text
		if form.Attendance != nil {
			attVal = pgtype.Text{String: *form.Attendance, Valid: true}
		}

		record, err := queries.CreateStudentLectureRecord(ctx.Request.Context(), sqlc.CreateStudentLectureRecordParams{
			LectureID:  lectureID,
			StudentID:  form.StudentID,
			Homework:   hwVal,
			Quiz:       quizVal,
			Attendance: attVal,
		})
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not create lecture record"})
			return
		}

		ctx.JSON(http.StatusCreated, record)
	}
}
