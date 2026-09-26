package services

import (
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
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required,min=8"`
}

func RegisterUser(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form registerRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		hash, err := bcrypt.GenerateFromPassword([]byte(form.Password), bcrypt.DefaultCost)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to hash password"})
			return
		}

		user, err := queries.CreateUser(ctx.Request.Context(), sqlc.CreateUserParams{
			Username:     form.Username,
			Email:        form.Email,
			PasswordHash: string(hash),
		})

		if err != nil {
			log.Printf("registration error: %v", err)
			ctx.JSON(http.StatusInternalServerError, gin.H{
				"error": "Failed to create user",
			})
			return
		}

		user.PasswordHash = ""
		ctx.JSON(http.StatusCreated, user)
	}
}

func LoginUser(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form loginRequest

		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid login request"})
			return
		}

		user, err := queries.GetUserByEmail(ctx.Request.Context(), form.Email)
		if err != nil {
			ctx.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			return
		}

		if !security.CheckPassword(form.Password, user.PasswordHash) {
			ctx.JSON(http.StatusUnauthorized, gin.H{"error": "invalid credentials"})
			return
		}

		accessToken, refreshToken, err := security.GenerateTokens(int(user.ID))
		if err != nil {
			log.Printf("failed to generate tokens for user %d: %v", user.ID, err)
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not process login"})
			return
		}

		ctx.JSON(http.StatusOK, gin.H{
			"accessToken":  accessToken,
			"refreshToken": refreshToken,
		})
	}
}

type refreshTokenRequest struct {
	RefreshToken string `json:"refreshToken" binding:"required"`
}

func RefreshToken(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form refreshTokenRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "refreshToken is required"})
			return
		}

		userID, err := security.ValidateToken(form.RefreshToken, true)
		if err != nil {
			ctx.JSON(http.StatusUnauthorized, gin.H{"error": "invalid or expired refresh token"})
			return
		}

		newAccessToken, newRefreshToken, err := security.GenerateTokens(userID)
		if err != nil {
			log.Printf("failed to generate refreshed tokens for user %d: %v", userID, err)
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not refresh tokens"})
			return
		}

		ctx.JSON(http.StatusOK, gin.H{
			"accessToken":  newAccessToken,
			"refreshToken": newRefreshToken,
		})
	}
}

type forgotPasswordRequest struct {
	Email string `json:"email" binding:"required,email"`
}

type resetPasswordRequest struct {
	Token    string `json:"token" binding:"required"`
	Password string `json:"password" binding:"required,min=8"`
}

func ForgotPassword(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form forgotPasswordRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "valid email is required"})
			return
		}

		user, err := queries.GetUserByEmail(ctx.Request.Context(), form.Email)
		if err != nil {
			// Return 200 without exposing user non-existence
			ctx.JSON(http.StatusOK, gin.H{
				"message": "If the email is registered, password reset instructions have been generated",
			})
			return
		}

		resetToken, err := security.GeneratePasswordResetToken(user.Email)
		if err != nil {
			log.Printf("failed to generate reset token for %s: %v", user.Email, err)
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not process password reset request"})
			return
		}

		log.Printf("password reset token generated for %s", user.Email)

		ctx.JSON(http.StatusOK, gin.H{
			"message":    "If the email is registered, password reset instructions have been generated",
			"resetToken": resetToken,
		})
	}
}

func ResetPassword(queries sqlc.Querier) gin.HandlerFunc {
	return func(ctx *gin.Context) {
		var form resetPasswordRequest
		if err := ctx.ShouldBindJSON(&form); err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "token and password (min 8 characters) are required"})
			return
		}

		email, err := security.ValidatePasswordResetToken(form.Token)
		if err != nil {
			ctx.JSON(http.StatusBadRequest, gin.H{"error": "invalid or expired reset token"})
			return
		}

		hashedPassword, err := bcrypt.GenerateFromPassword([]byte(form.Password), bcrypt.DefaultCost)
		if err != nil {
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not process new password"})
			return
		}

		_, err = queries.UpdateUserPassword(ctx.Request.Context(), sqlc.UpdateUserPasswordParams{
			Email:        email,
			PasswordHash: string(hashedPassword),
		})
		if err != nil {
			log.Printf("failed to update password for %s: %v", email, err)
			ctx.JSON(http.StatusInternalServerError, gin.H{"error": "could not update password"})
			return
		}

		ctx.JSON(http.StatusOK, gin.H{
			"message": "password reset successfully, you can now log in",
		})
	}
}
