package services

import (
	"net/http"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-gonic/gin"
)

func GetAllGroups(queries *sqlc.Queries) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		groups, err := queries.GetAllGroups(ctx.Request.Context())
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not retrieve groups"})
			return
		}

		ctx.JSON(http.StatusOK, groups)
	}
}
