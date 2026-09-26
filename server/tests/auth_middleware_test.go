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

func setupTestAuthRouter() *gin.Engine {
	r := gin.New()
	r.Use(middleware.RequireAuth(nil))
	r.GET("/protected", func(c *gin.Context) {
		userID, exists := c.Get("userID")
		if !exists {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "userID not found in context"})
			return
		}
		c.JSON(http.StatusOK, gin.H{"userID": userID})
	})
	return r
}

func TestRequireAuth_MissingHeader(t *testing.T) {
	router := setupTestAuthRouter()

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401 Unauthorized, got: %d", w.Code)
	}
}

func TestRequireAuth_MalformedHeader(t *testing.T) {
	router := setupTestAuthRouter()

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "InvalidHeaderValue")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401 Unauthorized, got: %d", w.Code)
	}
}

func TestRequireAuth_InvalidToken(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"
	config.App.JWTRefreshSecret = "test-refresh-key-1234567890123456"

	router := setupTestAuthRouter()

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer invalid.token.value")
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401 Unauthorized, got: %d", w.Code)
	}
}

func TestRequireAuth_ValidToken(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"
	config.App.JWTRefreshSecret = "test-refresh-key-1234567890123456"

	token, _, err := security.GenerateTokens(99)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	router := setupTestAuthRouter()

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)

	if w.Code != http.StatusOK {
		t.Fatalf("expected status 200 OK, got: %d (body: %s)", w.Code, w.Body.String())
	}
}
