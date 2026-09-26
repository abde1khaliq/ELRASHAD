package tests

import (
	"testing"

	"github.com/abde1khaliq/elrashad/internal/security"
)

func TestHashAndCheckPassword(t *testing.T) {
	password := "SecretPassword123!"

	hash, err := security.HashPassword(password)
	if err != nil {
		t.Fatalf("expected no error hashing password, got: %v", err)
	}

	if len(hash) == 0 {
		t.Fatal("expected non-empty hash string")
	}

	if hash == password {
		t.Fatal("hash should not be equal to plain password")
	}

	if !security.CheckPassword(password, hash) {
		t.Fatal("expected password to match hash")
	}

	if security.CheckPassword("WrongPassword", hash) {
		t.Fatal("expected incorrect password to not match hash")
	}
}
