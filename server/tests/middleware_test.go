package tests

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/abde1khaliq/elrashad/config"
	"github.com/abde1khaliq/elrashad/internal/middleware"
	"github.com/abde1khaliq/elrashad/internal/security"
	"github.com/gin-gonic/gin"
)

func init() {
	gin.SetMode(gin.TestMode)
}

func setupAuthMiddlewareTest(t *testing.T) *gin.Engine {
	config.App.JWTSecret = "test-secret-for-middleware-tests-12345"
	config.App.JWTRefreshSecret = "test-refresh-secret-12345"

	r := gin.New()
	r.Use(middleware.RequireAuth(nil))
	r.GET("/protected", func(c *gin.Context) {
		userID, exists := c.Get("userID")
		if !exists {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "userID missing from context"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"userID": userID})
	})

	return r
}

func TestRequireAuth_MissingHeader(t *testing.T) {
	router := setupAuthMiddlewareTest(t)

	req, _ := http.NewRequest(http.MethodGet, "/protected", nil)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401, got %d", rec.Code)
	}
}

func TestRequireAuth_MalformedHeader(t *testing.T) {
	router := setupAuthMiddlewareTest(t)

	req, _ := http.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Basic dXNlcjpwYXNz")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401, got %d", rec.Code)
	}
}

func TestRequireAuth_InvalidToken(t *testing.T) {
	router := setupAuthMiddlewareTest(t)

	req, _ := http.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer invalid.jwt.token")
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Errorf("expected status 401, got %d", rec.Code)
	}
}

func TestRequireAuth_ValidToken(t *testing.T) {
	router := setupAuthMiddlewareTest(t)

	expectedUserID := 77
	accessToken, _, err := security.GenerateTokens(expectedUserID)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	req, _ := http.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer "+accessToken)
	rec := httptest.NewRecorder()
	router.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Errorf("expected status 200, got %d; body: %s", rec.Code, rec.Body.String())
	}
}
