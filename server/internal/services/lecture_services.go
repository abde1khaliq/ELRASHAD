package services

import (
	"net/http"
	"strconv"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-gonic/gin"
)

func GetGroupLectures(queries *sqlc.Queries) gin.HandlerFunc {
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
