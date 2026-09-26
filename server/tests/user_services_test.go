package tests

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/abde1khaliq/elrashad/config"
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/security"
	"github.com/abde1khaliq/elrashad/internal/services"
	"github.com/gin-gonic/gin"
)

func TestRegisterUser_Success(t *testing.T) {
	mock := &MockQuerier{
		CreateUserFunc: func(ctx context.Context, arg sqlc.CreateUserParams) (sqlc.User, error) {
			if arg.Username != "testuser" || arg.Email != "test@example.com" {
				t.Fatalf("unexpected user params: %+v", arg)
			}
			return sqlc.User{
				ID:           1,
				Username:     arg.Username,
				Email:        arg.Email,
				PasswordHash: arg.PasswordHash,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/register", services.RegisterUser(mock))

	payload := map[string]string{
		"username": "testuser",
		"email":    "test@example.com",
		"password": "password123",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/register", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusCreated {
		t.Fatalf("expected status 201 Created, got: %d (body: %s)", w.Code, w.Body.String())
	}

	var user sqlc.User
	if err := json.Unmarshal(w.Body.Bytes(), &user); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}
	if user.PasswordHash != "" {
		t.Fatal("password hash should be redacted in response")
	}
}

func TestRegisterUser_InvalidPayload(t *testing.T) {
	mock := &MockQuerier{}

	router := gin.New()
	router.POST("/register", services.RegisterUser(mock))

	// Missing email and short password (< 8 chars)
	payload := map[string]string{
		"username": "testuser",
		"password": "123",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/register", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}

func TestLoginUser_Success(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"
	config.App.JWTRefreshSecret = "test-refresh-key-1234567890123456"

	hashed, _ := security.HashPassword("password123")

	mock := &MockQuerier{
		GetUserByEmailFunc: func(ctx context.Context, email string) (sqlc.User, error) {
			if email != "user@example.com" {
				return sqlc.User{}, errors.New("user not found")
			}
			return sqlc.User{
				ID:           5,
				Username:     "teacher",
				Email:        email,
				PasswordHash: hashed,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/login", services.LoginUser(mock))

	payload := map[string]string{
		"email":    "user@example.com",
		"password": "password123",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/login", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d (body: %s)", w.Code, w.Body.String())
	}

	var resp map[string]string
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if resp["accessToken"] == "" || resp["refreshToken"] == "" {
		t.Fatal("expected access and refresh tokens in response")
	}
}

func TestLoginUser_InvalidCredentials(t *testing.T) {
	mock := &MockQuerier{
		GetUserByEmailFunc: func(ctx context.Context, email string) (sqlc.User, error) {
			return sqlc.User{}, errors.New("user not found")
		},
	}

	router := gin.New()
	router.POST("/login", services.LoginUser(mock))

	payload := map[string]string{
		"email":    "unknown@example.com",
		"password": "password123",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/login", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401 Unauthorized, got: %d", w.Code)
	}
}

func TestRefreshToken_Success(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"
	config.App.JWTRefreshSecret = "test-refresh-key-1234567890123456"

	_, refreshToken, err := security.GenerateTokens(42)
	if err != nil {
		t.Fatalf("failed to generate tokens: %v", err)
	}

	mock := &MockQuerier{}
	router := gin.New()
	router.POST("/refresh", services.RefreshToken(mock))

	payload := map[string]string{
		"refreshToken": refreshToken,
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/refresh", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d (body: %s)", w.Code, w.Body.String())
	}

	var resp map[string]string
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if resp["accessToken"] == "" || resp["refreshToken"] == "" {
		t.Fatal("expected new access and refresh tokens in response")
	}

	// Verify new access token is valid
	uid, err := security.ValidateToken(resp["accessToken"], false)
	if err != nil || uid != 42 {
		t.Fatalf("expected valid token for user 42, got uid %d, err: %v", uid, err)
	}
}

func TestRefreshToken_InvalidToken(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"
	config.App.JWTRefreshSecret = "test-refresh-key-1234567890123456"

	mock := &MockQuerier{}
	router := gin.New()
	router.POST("/refresh", services.RefreshToken(mock))

	payload := map[string]string{
		"refreshToken": "invalid.jwt.token",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/refresh", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401 Unauthorized, got: %d", w.Code)
	}
}

func TestForgotPassword_Success(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"

	mock := &MockQuerier{
		GetUserByEmailFunc: func(ctx context.Context, email string) (sqlc.User, error) {
			if email != "admin@example.com" {
				return sqlc.User{}, errors.New("user not found")
			}
			return sqlc.User{
				ID:       1,
				Email:    email,
				Username: "admin",
			}, nil
		},
	}

	router := gin.New()
	router.POST("/forgot-password", services.ForgotPassword(mock))

	payload := map[string]string{
		"email": "admin@example.com",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/forgot-password", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d", w.Code)
	}

	var resp map[string]string
	if err := json.Unmarshal(w.Body.Bytes(), &resp); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if resp["resetToken"] == "" {
		t.Fatal("expected resetToken in response")
	}

	// Validate reset token
	email, err := security.ValidatePasswordResetToken(resp["resetToken"])
	if err != nil || email != "admin@example.com" {
		t.Fatalf("expected valid reset token for admin@example.com, got: %s, err: %v", email, err)
	}
}

func TestResetPassword_Success(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"

	resetToken, err := security.GeneratePasswordResetToken("admin@example.com")
	if err != nil {
		t.Fatalf("failed to generate reset token: %v", err)
	}

	updatedCalled := false
	mock := &MockQuerier{
		UpdateUserPasswordFunc: func(ctx context.Context, arg sqlc.UpdateUserPasswordParams) (sqlc.User, error) {
			updatedCalled = true
			if arg.Email != "admin@example.com" {
				t.Fatalf("expected email admin@example.com, got %s", arg.Email)
			}
			if !security.CheckPassword("newpassword123", arg.PasswordHash) {
				t.Fatal("password was not hashed correctly")
			}
			return sqlc.User{
				ID:           1,
				Email:        arg.Email,
				PasswordHash: arg.PasswordHash,
			}, nil
		},
	}

	router := gin.New()
	router.POST("/reset-password", services.ResetPassword(mock))

	payload := map[string]string{
		"token":    resetToken,
		"password": "newpassword123",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/reset-password", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d (body: %s)", w.Code, w.Body.String())
	}
	if !updatedCalled {
		t.Fatal("expected UpdateUserPassword to be called")
	}
}

func TestResetPassword_InvalidToken(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"

	mock := &MockQuerier{}
	router := gin.New()
	router.POST("/reset-password", services.ResetPassword(mock))

	payload := map[string]string{
		"token":    "invalid.token.here",
		"password": "newpassword123",
	}
	body, _ := json.Marshal(payload)

	req := httptest.NewRequest(http.MethodPost, "/reset-password", bytes.NewReader(body))
	req.Header.Set("Content-Type", "application/json")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400 Bad Request, got: %d", w.Code)
	}
}
