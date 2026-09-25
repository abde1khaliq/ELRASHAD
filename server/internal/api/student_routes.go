package api

import (
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/middleware"
	"github.com/gin-gonic/gin"
)

func StudentRoutes(router *gin.RouterGroup, queries *sqlc.Queries) {
	students := router.Group("/students")
	students.Use(middleware.RequireAuth(queries))
	{
		students.GET("/students")
	}
}
