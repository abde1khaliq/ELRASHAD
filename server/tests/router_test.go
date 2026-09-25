package tests

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/abde1khaliq/elrashad/internal/api"
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/router"
	"github.com/gin-gonic/gin"
)

func init() {
	gin.SetMode(gin.TestMode)
}

func TestHealthEndpoint(t *testing.T) {
	mockQueries := &sqlc.Queries{}
	r := router.Setup(mockQueries)

	req, _ := http.NewRequest(http.MethodGet, "/health", nil)
	rec := httptest.NewRecorder()

	r.ServeHTTP(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("expected status 200, got %d", rec.Code)
	}

	expectedBody := `{"status":"ok"}`
	if rec.Body.String() != expectedBody {
		t.Errorf("expected body %s, got %s", expectedBody, rec.Body.String())
	}
}

func TestCORS_Preflight(t *testing.T) {
	mockQueries := &sqlc.Queries{}
	r := router.Setup(mockQueries)

	req, _ := http.NewRequest(http.MethodOptions, "/api/groups", nil)
	req.Header.Set("Origin", "http://localhost:3000")
	req.Header.Set("Access-Control-Request-Method", "POST")
	req.Header.Set("Access-Control-Request-Headers", "Authorization, Content-Type")
	rec := httptest.NewRecorder()

	r.ServeHTTP(rec, req)

	// Preflight should return 204 No Content or 200 OK
	if rec.Code != http.StatusNoContent && rec.Code != http.StatusOK {
		t.Fatalf("expected status 204 or 200 for OPTIONS, got %d", rec.Code)
	}

	allowOrigin := rec.Header().Get("Access-Control-Allow-Origin")
	if allowOrigin != "http://localhost:3000" && allowOrigin != "*" {
		t.Errorf("expected Access-Control-Allow-Origin header, got %s", allowOrigin)
	}

	allowCredentials := rec.Header().Get("Access-Control-Allow-Credentials")
	if allowCredentials != "true" {
		t.Errorf("expected Access-Control-Allow-Credentials 'true', got %s", allowCredentials)
	}
}

func TestRoutesRegistration(t *testing.T) {
	r := gin.New()
	apiGroup := r.Group("/api")

	mockQueries := &sqlc.Queries{}

	api.UserRoutes(apiGroup, mockQueries)
	api.GroupRoutes(apiGroup, mockQueries)
	api.StudentRoutes(apiGroup, mockQueries)

	routes := r.Routes()
	if len(routes) == 0 {
		t.Fatal("expected registered routes, got 0")
	}

	expectedRoutes := map[string]string{
		"POST /api/users/login":         "",
		"GET /api/groups":               "",
		"GET /api/groups/":              "",
		"POST /api/groups":              "",
		"POST /api/groups/":             "",
		"GET /api/groups/:id/students":  "",
		"POST /api/groups/:id/students": "",
		"POST /api/students":            "",
		"POST /api/students/":           "",
	}

	foundRoutes := make(map[string]bool)
	for _, route := range routes {
		key := route.Method + " " + route.Path
		foundRoutes[key] = true
	}

	for expected := range expectedRoutes {
		if !foundRoutes[expected] {
			t.Errorf("expected route '%s' was not registered", expected)
		}
	}
}
