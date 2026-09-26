package services

import (
	"net/http"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-gonic/gin"
)

type createGroupRequest struct {
	Name string `json:"name" binding:"required,min=1,max=100"`
}

func GetAllGroups(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		groups, err := queries.GetAllGroups(ctx.Request.Context())
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not retrieve groups"})
			return
		}

		ctx.JSON(http.StatusOK, groups)
	}
}

func CreateGroup(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form createGroupRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "name is required"})
			return
		}

		group, err := queries.CreateGroup(ctx.Request.Context(), form.Name)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not create group"})
			return
		}

		ctx.JSON(http.StatusCreated, group)
	}
}
