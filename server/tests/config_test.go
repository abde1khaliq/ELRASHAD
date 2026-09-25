package tests

import (
	"os"
	"testing"

	"github.com/abde1khaliq/elrashad/config"
)

func TestConfigLoad(t *testing.T) {
	os.Setenv("PORT", "9999")
	os.Setenv("JWT_SECRET", "secret_abc")
	os.Setenv("JWT_REFRESH_SECRET", "refresh_xyz")
	os.Setenv("POSTGRES_DATABASE_URL", "postgres://localhost/test")
	defer func() {
		os.Unsetenv("PORT")
		os.Unsetenv("JWT_SECRET")
		os.Unsetenv("JWT_REFRESH_SECRET")
		os.Unsetenv("POSTGRES_DATABASE_URL")
	}()

	config.Load()

	if config.App.Port != "9999" {
		t.Errorf("expected Port '9999', got '%s'", config.App.Port)
	}
	if config.App.JWTSecret != "secret_abc" {
		t.Errorf("expected JWTSecret 'secret_abc', got '%s'", config.App.JWTSecret)
	}
	if config.App.JWTRefreshSecret != "refresh_xyz" {
		t.Errorf("expected JWTRefreshSecret 'refresh_xyz', got '%s'", config.App.JWTRefreshSecret)
	}
	if config.App.PostgresDBUrl != "postgres://localhost/test" {
		t.Errorf("expected PostgresDBUrl 'postgres://localhost/test', got '%s'", config.App.PostgresDBUrl)
	}
}

func TestConfigDefaultPort(t *testing.T) {
	os.Unsetenv("PORT")
	config.Load()

	if config.App.Port != "8080" {
		t.Errorf("expected default Port '8080', got '%s'", config.App.Port)
	}
}
