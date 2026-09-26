package services

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

type createStudentRequest struct {
	Username     string  `json:"username" binding:"required,min=1,max=100"`
	GroupID      int32   `json:"group_id"`
	Code         *int32  `json:"code" binding:"omitempty,min=0"`
	PhoneNumber  *string `json:"phone_number" binding:"omitempty,max=30"`
	ParentPhone1 *string `json:"parent_phone_1" binding:"omitempty,max=30"`
	ParentPhone2 *string `json:"parent_phone_2" binding:"omitempty,max=30"`
}

type updateStudentRequest struct {
	Username     string  `json:"username" binding:"required,min=1,max=100"`
	Code         *int32  `json:"code" binding:"omitempty,min=0"`
	PhoneNumber  *string `json:"phone_number" binding:"omitempty,max=30"`
	ParentPhone1 *string `json:"parent_phone_1" binding:"omitempty,max=30"`
	ParentPhone2 *string `json:"parent_phone_2" binding:"omitempty,max=30"`
}

func GetGroupStudents(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		UnparsedGroupID, err := strconv.ParseInt(ctx.Param("id"), 10, 32)
		if err != nil || UnparsedGroupID <= 0 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid group id"})
			return
		}
		groupId := int32(UnparsedGroupID)
		students, err := queries.GetStudentsByGroupId(ctx.Request.Context(), groupId)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not retrieve group students"})
			return
		}

		ctx.JSON(http.StatusOK, students)
	}
}

func CreateStudent(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form createStudentRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid student data"})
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

		var codeVal pgtype.Int4
		if form.Code != nil {
			codeVal = pgtype.Int4{Int32: *form.Code, Valid: true}
		}

		var phoneVal pgtype.Text
		if form.PhoneNumber != nil && *form.PhoneNumber != "" {
			phoneVal = pgtype.Text{String: *form.PhoneNumber, Valid: true}
		}

		var parentPhone1Val pgtype.Text
		if form.ParentPhone1 != nil && *form.ParentPhone1 != "" {
			parentPhone1Val = pgtype.Text{String: *form.ParentPhone1, Valid: true}
		}

		var parentPhone2Val pgtype.Text
		if form.ParentPhone2 != nil && *form.ParentPhone2 != "" {
			parentPhone2Val = pgtype.Text{String: *form.ParentPhone2, Valid: true}
		}

		student, err := queries.CreateStudent(ctx.Request.Context(), sqlc.CreateStudentParams{
			Username:     form.Username,
			GroupID:      groupID,
			Code:         codeVal,
			PhoneNumber:  phoneVal,
			ParentPhone1: parentPhone1Val,
			ParentPhone2: parentPhone2Val,
		})
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not create student"})
			return
		}

		ctx.JSON(http.StatusCreated, student)
	}
}

func UpdateStudent(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		studentIDStr := ctx.Param("student_id")
		if studentIDStr == "" {
			studentIDStr = ctx.Param("id")
		}

		unparsedStudentID, err := strconv.ParseInt(studentIDStr, 10, 32)
		if err != nil || unparsedStudentID <= 0 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid student id"})
			return
		}
		studentID := int32(unparsedStudentID)

		var form updateStudentRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid student data"})
			return
		}

		var codeVal pgtype.Int4
		if form.Code != nil {
			codeVal = pgtype.Int4{Int32: *form.Code, Valid: true}
		}

		var phoneVal pgtype.Text
		if form.PhoneNumber != nil && *form.PhoneNumber != "" {
			phoneVal = pgtype.Text{String: *form.PhoneNumber, Valid: true}
		}

		var parentPhone1Val pgtype.Text
		if form.ParentPhone1 != nil && *form.ParentPhone1 != "" {
			parentPhone1Val = pgtype.Text{String: *form.ParentPhone1, Valid: true}
		}

		var parentPhone2Val pgtype.Text
		if form.ParentPhone2 != nil && *form.ParentPhone2 != "" {
			parentPhone2Val = pgtype.Text{String: *form.ParentPhone2, Valid: true}
		}

		student, err := queries.UpdateStudent(ctx.Request.Context(), sqlc.UpdateStudentParams{
			ID:           studentID,
			Username:     form.Username,
			Code:         codeVal,
			PhoneNumber:  phoneVal,
			ParentPhone1: parentPhone1Val,
			ParentPhone2: parentPhone2Val,
		})
		if err != nil {
			if errors.Is(err, pgx.ErrNoRows) {
				ctx.JSON(http.StatusNotFound, gin.H{"error": "student not found"})
				return
			}
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not update student"})
			return
		}

		ctx.JSON(http.StatusOK, student)
	}
}
