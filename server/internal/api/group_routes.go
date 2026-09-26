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
		groups.GET("", services.GetAllGroups(queries))
		groups.POST("", services.CreateGroup(queries))
		groups.GET("/:id/students", services.GetGroupStudents(queries))
		groups.POST("/:id/students", services.CreateStudent(queries))
		groups.PUT("/:id/students/:student_id", services.UpdateStudent(queries))
		groups.PATCH("/:id/students/:student_id", services.UpdateStudent(queries))
		groups.GET("/:id/lectures", services.GetGroupLectures(queries))
		groups.POST("/:id/lectures", services.CreateLecture(queries))
	}
}
