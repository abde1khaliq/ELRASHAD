package tests

import (
	"testing"
	"time"

	"github.com/abde1khaliq/elrashad/config"
	"github.com/abde1khaliq/elrashad/internal/security"
	"github.com/golang-jwt/jwt/v4"
)

func setupTestJWTConfig() {
	config.App.JWTSecret = "test-access-secret-key-1234567890"
	config.App.JWTRefreshSecret = "test-refresh-secret-key-1234567890"
}

func TestHashPassword(t *testing.T) {
	password := "superSecret123!"

	hash, err := security.HashPassword(password)
	if err != nil {
		t.Fatalf("expected no error, got %v", err)
	}

	if hash == "" {
		t.Fatal("expected non-empty hash string")
	}

	if hash == password {
		t.Fatal("hash should not equal plain text password")
	}
}

func TestCheckPassword(t *testing.T) {
	password := "correctPassword123"
	wrongPassword := "incorrectPassword123"

	hash, err := security.HashPassword(password)
	if err != nil {
		t.Fatalf("failed to hash password: %v", err)
	}

	if !security.CheckPassword(password, hash) {
		t.Errorf("expected CheckPassword to return true for correct password")
	}

	if security.CheckPassword(wrongPassword, hash) {
		t.Errorf("expected CheckPassword to return false for incorrect password")
	}

	if security.CheckPassword("", hash) {
		t.Errorf("expected CheckPassword to return false for empty password")
	}

	if security.CheckPassword(password, "invalid_hash_format") {
		t.Errorf("expected CheckPassword to return false for invalid hash string")
	}
}

func TestGenerateTokens_Success(t *testing.T) {
	setupTestJWTConfig()

	userID := 42
	accessToken, refreshToken, err := security.GenerateTokens(userID)

	if err != nil {
		t.Fatalf("expected no error generating tokens, got %v", err)
	}

	if accessToken == "" {
		t.Error("expected non-empty access token")
	}

	if refreshToken == "" {
		t.Error("expected non-empty refresh token")
	}

	if accessToken == refreshToken {
		t.Error("access token and refresh token should be distinct")
	}
}

func TestGenerateTokens_MissingJWTSecret(t *testing.T) {
	config.App.JWTSecret = ""
	config.App.JWTRefreshSecret = "test-refresh-secret"

	_, _, err := security.GenerateTokens(1)
	if err == nil {
		t.Error("expected error when JWTSecret is empty")
	}
}

func TestGenerateTokens_MissingJWTRefreshSecret(t *testing.T) {
	config.App.JWTSecret = "test-access-secret"
	config.App.JWTRefreshSecret = ""

	_, _, err := security.GenerateTokens(1)
	if err == nil {
		t.Error("expected error when JWTRefreshSecret is empty")
	}
}

func TestValidateToken_AccessToken(t *testing.T) {
	setupTestJWTConfig()

	userID := 105
	accessToken, _, err := security.GenerateTokens(userID)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	extractedID, err := security.ValidateToken(accessToken, false)
	if err != nil {
		t.Fatalf("expected valid token, got error: %v", err)
	}

	if extractedID != userID {
		t.Errorf("expected userID %d, got %d", userID, extractedID)
	}
}

func TestValidateToken_RefreshToken(t *testing.T) {
	setupTestJWTConfig()

	userID := 202
	_, refreshToken, err := security.GenerateTokens(userID)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	extractedID, err := security.ValidateToken(refreshToken, true)
	if err != nil {
		t.Fatalf("expected valid refresh token, got error: %v", err)
	}

	if extractedID != userID {
		t.Errorf("expected userID %d, got %d", userID, extractedID)
	}
}

func TestValidateToken_WrongSecret(t *testing.T) {
	setupTestJWTConfig()

	userID := 50
	accessToken, _, err := security.GenerateTokens(userID)
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	// Validating access token with refresh secret (isRefresh=true) should fail signature
	_, err = security.ValidateToken(accessToken, true)
	if err == nil {
		t.Error("expected validation error when validating access token with refresh secret")
	}
}

func TestValidateToken_ExpiredToken(t *testing.T) {
	setupTestJWTConfig()

	claims := jwt.MapClaims{
		"sub": 1,
		"exp": time.Now().Add(-1 * time.Hour).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString([]byte(config.App.JWTSecret))
	if err != nil {
		t.Fatalf("failed to sign expired token: %v", err)
	}

	_, err = security.ValidateToken(tokenString, false)
	if err == nil {
		t.Error("expected error for expired token")
	}
}

func TestValidateToken_MalformedToken(t *testing.T) {
	setupTestJWTConfig()

	_, err := security.ValidateToken("not.a.valid.jwt.string", false)
	if err == nil {
		t.Error("expected error for malformed token")
	}
}

func TestValidateToken_MissingSecretConfig(t *testing.T) {
	config.App.JWTSecret = ""

	_, err := security.ValidateToken("some.token", false)
	if err == nil {
		t.Error("expected error when secret is not configured")
	}
}
