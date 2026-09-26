package tests

import (
	"testing"

	"github.com/abde1khaliq/elrashad/config"
	"github.com/abde1khaliq/elrashad/internal/security"
)

func TestGenerateAndValidateTokens(t *testing.T) {
	config.App.JWTSecret = "test-secret-key-1234567890123456"
	config.App.JWTRefreshSecret = "test-refresh-key-1234567890123456"

	userID := 42

	accessToken, refreshToken, err := security.GenerateTokens(userID)
	if err != nil {
		t.Fatalf("expected no error generating tokens, got: %v", err)
	}

	if accessToken == "" || refreshToken == "" {
		t.Fatal("expected non-empty access and refresh tokens")
	}

	// Validate valid access token
	parsedUserID, err := security.ValidateToken(accessToken, false)
	if err != nil {
		t.Fatalf("expected access token to be valid, got error: %v", err)
	}
	if parsedUserID != userID {
		t.Fatalf("expected user ID %d, got %d", userID, parsedUserID)
	}

	// Validate valid refresh token
	parsedRefreshUserID, err := security.ValidateToken(refreshToken, true)
	if err != nil {
		t.Fatalf("expected refresh token to be valid, got error: %v", err)
	}
	if parsedRefreshUserID != userID {
		t.Fatalf("expected user ID %d, got %d", userID, parsedRefreshUserID)
	}

	// Validating access token with refresh secret should fail
	_, err = security.ValidateToken(accessToken, true)
	if err == nil {
		t.Fatal("expected validating access token as refresh token to fail")
	}

	// Invalid token string should fail
	_, err = security.ValidateToken("invalid.jwt.token", false)
	if err == nil {
		t.Fatal("expected invalid token string to fail validation")
	}
}

func TestGenerateTokens_MissingSecrets(t *testing.T) {
	config.App.JWTSecret = ""
	config.App.JWTRefreshSecret = ""

	_, _, err := security.GenerateTokens(1)
	if err == nil {
		t.Fatal("expected error when JWT secrets are missing")
	}
}
