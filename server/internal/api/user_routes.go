package api

import (
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/services"
	"github.com/gin-gonic/gin"
)

func UserRoutes(router *gin.RouterGroup, queries *sqlc.Queries) {
	users := router.Group("/users")
	{
		users.POST("/register", services.RegisterUser(queries))
	}
}
