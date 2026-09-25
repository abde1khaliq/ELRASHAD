package services

import (
	"net/http"
	"strconv"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgtype"
)

type createStudentRequest struct {
	Username string `json:"username" binding:"required"`
	GroupID  int32  `json:"group_id"`
	Code     *int32 `json:"code"`
}

func GetGroupStudents(queries *sqlc.Queries) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		UnparsedGroupID, err := strconv.ParseInt(ctx.Param("id"), 10, 32)
		if err != nil {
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

func CreateStudent(queries *sqlc.Queries) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form createStudentRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid student data"})
			return
		}

		groupID := form.GroupID
		if paramID := ctx.Param("id"); paramID != "" {
			parsedID, err := strconv.ParseInt(paramID, 10, 32)
			if err == nil && parsedID > 0 {
				groupID = int32(parsedID)
			}
		}

		if groupID == 0 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "group_id is required"})
			return
		}

		var codeVal pgtype.Int4
		if form.Code != nil {
			codeVal = pgtype.Int4{Int32: *form.Code, Valid: true}
		}

		student, err := queries.CreateStudent(ctx.Request.Context(), sqlc.CreateStudentParams{
			Username: form.Username,
			GroupID:  groupID,
			Code:     codeVal,
		})
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not create student"})
			return
		}

		ctx.JSON(http.StatusCreated, student)
	}
}
