package services

import (
	"fmt"
	"log"
	"net/http"

	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/security"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

type registerRequest struct {
	Username string `json:"username" binding:"required"`
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

type loginRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required,min=8"`
}

func RegisterUser(queries *sqlc.Queries) gin.HandlerFunc {
	return func(c *gin.Context) {
		var form registerRequest
		if err := c.ShouldBindJSON(&form); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		hash, err := bcrypt.GenerateFromPassword([]byte(form.Password), bcrypt.DefaultCost)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}

		user, err := queries.CreateUser(c.Request.Context(), sqlc.CreateUserParams{
			Username:     form.Username,
			Email:        form.Email,
			PasswordHash: string(hash),
		})

		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to create user",
			})
			fmt.Print(err.Error())
			return
		}

		user.PasswordHash = ""
		c.JSON(http.StatusCreated, user)
	}
}

func LoginUser(queries *sqlc.Queries) gin.HandlerFunc {
	return func(c *gin.Context) {
		var form loginRequest

		if err := c.ShouldBindJSON(&form); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid login request"})
			return
		}

		user, err := queries.GetUserByEmail(c.Request.Context(), form.Email)

		if !security.CheckPassword(form.Password, user.PasswordHash) {
			c.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			return
		}

		accessToken, refreshToken, err := security.GenerateTokens(int(user.ID))
		if err != nil {
			log.Printf("failed to generate tokens for user %d: %v", user.ID, err)
			c.JSON(http.StatusInternalServerError, gin.H{"error": "could not process login"})
			return
		}

		c.JSON(http.StatusOK, gin.H{
			"accessToken":  accessToken,
			"refreshToken": refreshToken,
		})
	}
}
