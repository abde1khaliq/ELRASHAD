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
		// Rate limit for token refresh: 10 req burst, 1 req per second
		users.POST("/refresh", middleware.RateLimit(rate.Every(time.Second), 10), services.RefreshToken(queries))
		// Rate limit for forgot password: 3 req burst, 1 req every 20 seconds
		users.POST("/forgot-password", middleware.RateLimit(rate.Every(20*time.Second), 3), services.ForgotPassword(queries))
		// Rate limit for reset password: 5 req burst, 1 req every 10 seconds
		users.POST("/reset-password", middleware.RateLimit(rate.Every(10*time.Second), 5), services.ResetPassword(queries))
	}
}
