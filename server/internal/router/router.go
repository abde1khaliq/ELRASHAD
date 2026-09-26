package router

import (
	"os"
	"strings"
	"time"

	"github.com/abde1khaliq/elrashad/internal/api"
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func Setup(queries *sqlc.Queries) *gin.Engine {
	allowedOriginsEnv := os.Getenv("ALLOWED_ORIGINS")
	var allowedOrigins []string
	if allowedOriginsEnv != "" {
		for _, o := range strings.Split(allowedOriginsEnv, ",") {
			trimmed := strings.TrimSpace(o)
			if trimmed != "" {
				allowedOrigins = append(allowedOrigins, trimmed)
			}
		}
	}
	if len(allowedOrigins) == 0 {
		allowedOrigins = []string{"http://localhost:3000", "http://127.0.0.1:3000"}
	}

	config := cors.Config{
		AllowOrigins: allowedOrigins,
		AllowMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"},
		AllowHeaders: []string{
			"Origin",
			"Content-Type",
			"Content-Length",
			"Accept",
			"Accept-Encoding",
			"Authorization",
			"X-Requested-With",
			"X-CSRF-Token",
		},
		ExposeHeaders:    []string{"Content-Length", "Authorization"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}

	router := gin.Default()

	router.Use(cors.New(config))

	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "ok",
		})
	})

	apiGroup := router.Group("/api")
	api.UserRoutes(apiGroup, queries)
	api.GroupRoutes(apiGroup, queries)
	api.StudentRoutes(apiGroup, queries)
	api.LectureRoutes(apiGroup, queries)

	return router
}
