package api

import (
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/middleware"
	"github.com/abde1khaliq/elrashad/internal/services"
	"github.com/gin-gonic/gin"
)

func LectureRoutes(router *gin.RouterGroup, queries *sqlc.Queries) {
	lectures := router.Group("/lectures")
	lectures.Use(middleware.RequireAuth(queries))
	{
		lectures.GET("/:id/records", services.GetLectureRecords(queries))
		lectures.POST("/:id/records", services.CreateLectureRecord(queries))
		lectures.PATCH("/:id/quiz-total", services.UpdateLectureQuizTotal(queries))
		lectures.PUT("/:id/quiz-total", services.UpdateLectureQuizTotal(queries))
	}
}
