package api

import (
	"time"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/middleware"
	"github.com/abde1khaliq/elrashad/internal/services"
	"github.com/gin-gonic/gin"
	"golang.org/x/time/rate"
)

func UserRoutes(router *gin.RouterGroup, queries *sqlc.Queries) {
	users := router.Group("/users")
	{
		// Strict rate limit for login: 5 req burst, 1 req every 2 seconds
		users.POST("/login", middleware.RateLimit(rate.Every(2*time.Second), 5), services.LoginUser(queries))
	}
}
