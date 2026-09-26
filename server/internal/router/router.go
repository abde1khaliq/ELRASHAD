package router

import (
	"time"

	"github.com/abde1khaliq/elrashad/internal/api"
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func Setup(queries *sqlc.Queries) *gin.Engine {
	config := cors.Config{
		AllowOriginFunc: func(origin string) bool {
			return true
		},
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
