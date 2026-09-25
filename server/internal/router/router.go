package router

import (
	"github.com/abde1khaliq/elrashad/internal/api"
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func Setup(queries *sqlc.Queries) *gin.Engine {

	config := cors.DefaultConfig()
	config.AllowOrigins = []string{"http://localhost:3000"}
	config.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	config.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	config.AllowCredentials = true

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

	return router
}
