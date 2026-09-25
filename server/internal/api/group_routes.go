package api

import (
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/middleware"
	"github.com/abde1khaliq/elrashad/internal/services"
	"github.com/gin-gonic/gin"
)

func GroupRoutes(router *gin.RouterGroup, queries *sqlc.Queries) {
	groups := router.Group("/groups")
	groups.Use(middleware.RequireAuth(queries))
	{
		groups.GET("/", services.GetAllGroups(queries))
		groups.GET("/{id}/students", services.GetGroupStudents(queries))
	}
}
