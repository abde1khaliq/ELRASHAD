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

func setupUserTestRouter(queries sqlc.Querier) *gin.Engine {
	config.App.JWTSecret = "test-jwt-secret-key-1234567890"
	config.App.JWTRefreshSecret = "test-jwt-refresh-secret-1234567890"

	r := gin.New()
	r.POST("/register", services.RegisterUser(queries))
	r.POST("/login", services.LoginUser(queries))
	return r
}

func TestRegisterUser_Success(t *testing.T) {
	mock := &MockQuerier{
		CreateUserFn: func(ctx context.Context, arg sqlc.CreateUserParams) (sqlc.User, error) {
			if arg.Username != "testuser" || arg.Email != "test@example.com" {
				t.Errorf("unexpected params: %+v", arg)
			}
			return sqlc.User{
				ID:           1,
				Username:     arg.Username,
				Email:        arg.Email,
				PasswordHash: arg.PasswordHash,
			}, nil
		},
	}

	router := setupUserTestRouter(mock)

	body, _ := json.Marshal(map[string]string{
		"username": "testuser",
		"email":    "test@example.com",
		"password": "password123",
	})
	req, _ := http.NewRequest(http.MethodPost, "/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusCreated {
		t.Fatalf("expected status 201, got %d; body: %s", rec.Code, rec.Body.String())
	}

	var user sqlc.User
	if err := json.Unmarshal(rec.Body.Bytes(), &user); err != nil {
		t.Fatalf("failed to decode response: %v", err)
	}

	if user.Username != "testuser" || user.Email != "test@example.com" {
		t.Errorf("unexpected user data: %+v", user)
	}

	if user.PasswordHash != "" {
		t.Errorf("expected empty passwordHash in response, got %s", user.PasswordHash)
	}
}

func TestRegisterUser_InvalidJSON(t *testing.T) {
	mock := &MockQuerier{}
	router := setupUserTestRouter(mock)

	// Missing password
	body, _ := json.Marshal(map[string]string{
		"username": "testuser",
		"email":    "test@example.com",
	})
	req, _ := http.NewRequest(http.MethodPost, "/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 for missing password, got %d", rec.Code)
	}
}

func TestRegisterUser_DBError(t *testing.T) {
	mock := &MockQuerier{
		CreateUserFn: func(ctx context.Context, arg sqlc.CreateUserParams) (sqlc.User, error) {
			return sqlc.User{}, errors.New("db insert failed")
		},
	}
	router := setupUserTestRouter(mock)

	body, _ := json.Marshal(map[string]string{
		"username": "testuser",
		"email":    "test@example.com",
		"password": "password123",
	})
	req, _ := http.NewRequest(http.MethodPost, "/register", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Errorf("expected status 500 for DB error, got %d", rec.Code)
	}
}

func TestLoginUser_Success(t *testing.T) {
	plainPassword := "correctPassword123"
	hash, err := security.HashPassword(plainPassword)
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	mock := &MockQuerier{
		GetUserByEmailFn: func(ctx context.Context, email string) (sqlc.User, error) {
			if email != "user@example.com" {
				return sqlc.User{}, errors.New("user not found")
			}
			return sqlc.User{
				ID:           10,
				Username:     "testuser",
				Email:        email,
				PasswordHash: hash,
			}, nil
		},
	}
	router := setupUserTestRouter(mock)

	body, _ := json.Marshal(map[string]string{
		"email":    "user@example.com",
		"password": plainPassword,
	})
	req, _ := http.NewRequest(http.MethodPost, "/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d; body: %s", rec.Code, rec.Body.String())
	}

	var res map[string]string
	if err := json.Unmarshal(rec.Body.Bytes(), &res); err != nil {
		t.Fatalf("failed to unmarshal login response: %v", err)
	}

	if res["accessToken"] == "" || res["refreshToken"] == "" {
		t.Errorf("expected accessToken and refreshToken, got %+v", res)
	}
}

func TestLoginUser_InvalidJSON(t *testing.T) {
	mock := &MockQuerier{}
	router := setupUserTestRouter(mock)

	req, _ := http.NewRequest(http.MethodPost, "/login", bytes.NewBufferString("invalid json"))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Errorf("expected status 400 for malformed json, got %d", rec.Code)
	}
}

func TestLoginUser_UserNotFound(t *testing.T) {
	mock := &MockQuerier{
		GetUserByEmailFn: func(ctx context.Context, email string) (sqlc.User, error) {
			return sqlc.User{}, errors.New("no rows in result set")
		},
	}
	router := setupUserTestRouter(mock)

	body, _ := json.Marshal(map[string]string{
		"email":    "unknown@example.com",
		"password": "password123",
	})
	req, _ := http.NewRequest(http.MethodPost, "/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401 for unknown user, got %d", rec.Code)
	}
}

func TestLoginUser_WrongPassword(t *testing.T) {
	hash, _ := security.HashPassword("theRightPassword123")

	mock := &MockQuerier{
		GetUserByEmailFn: func(ctx context.Context, email string) (sqlc.User, error) {
			return sqlc.User{
				ID:           5,
				Email:        email,
				PasswordHash: hash,
			}, nil
		},
	}
	router := setupUserTestRouter(mock)

	body, _ := json.Marshal(map[string]string{
		"email":    "user@example.com",
		"password": "theWrongPassword123",
	})
	req, _ := http.NewRequest(http.MethodPost, "/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401 for wrong password, got %d", rec.Code)
	}
}

func TestLoginUser_TokenError(t *testing.T) {
	hash, _ := security.HashPassword("myPassword123")

	mock := &MockQuerier{
		GetUserByEmailFn: func(ctx context.Context, email string) (sqlc.User, error) {
			return sqlc.User{
				ID:           5,
				Email:        email,
				PasswordHash: hash,
			}, nil
		},
	}
	router := setupUserTestRouter(mock)

	// Unset JWT Secret to trigger token generation error
	config.App.JWTSecret = ""

	body, _ := json.Marshal(map[string]string{
		"email":    "user@example.com",
		"password": "myPassword123",
	})
	req, _ := http.NewRequest(http.MethodPost, "/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	rec := httptest.NewRecorder()

	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusInternalServerError {
		t.Errorf("expected status 500 when token generation fails, got %d", rec.Code)
	}
}
