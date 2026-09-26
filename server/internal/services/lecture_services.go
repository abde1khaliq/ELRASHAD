package services

import (
	"net/http"
	"strconv"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgtype"
)

type createLectureRequest struct {
	Name    string `json:"name" binding:"required"`
	GroupID int32  `json:"group_id"`
}

func GetGroupLectures(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		UnparsedGroupID, err := strconv.ParseInt(ctx.Param("id"), 10, 32)
		if err != nil {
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
			if err == nil && parsedID > 0 {
				groupID = int32(parsedID)
			}
		}

		if groupID == 0 {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "group_id is required"})
			return
		}

		var nameVal pgtype.Text
		if form.Name != "" {
			nameVal = pgtype.Text{String: form.Name, Valid: true}
		}

		lecture, err := queries.CreateLecture(ctx.Request.Context(), sqlc.CreateLectureParams{
			GroupID: groupID,
			Name:    nameVal,
		})
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not create lecture"})
			return
		}

		ctx.JSON(http.StatusCreated, lecture)
	}
}
