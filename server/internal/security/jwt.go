package security

import (
	"errors"
	"time"

	"github.com/abde1khaliq/elrashad/config"
	"github.com/golang-jwt/jwt/v4"
)

func GenerateTokens(userID int) (string, string, error) {
	if len(config.App.JWTSecret) == 0 {
		return "", "", errors.New("JWT_SECRET not set")
	}
	if len(config.App.JWTRefreshSecret) == 0 {
		return "", "", errors.New("JWT_REFRESH_SECRET not set")
	}

	accessClaims := jwt.MapClaims{
		"sub":        userID,
		"exp":        time.Now().Add(15 * time.Minute).Unix(),
		"iat":        time.Now().Unix(),
		"iss":        "elrashad-api",
		"token_type": "access",
	}
	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	accessString, err := accessToken.SignedString([]byte(config.App.JWTSecret))
	if err != nil {
		return "", "", err
	}

	refreshClaims := jwt.MapClaims{
		"sub":        userID,
		"exp":        time.Now().Add(7 * 24 * time.Hour).Unix(),
		"iat":        time.Now().Unix(),
		"iss":        "elrashad-api",
		"token_type": "refresh",
	}
	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)
	refreshString, err := refreshToken.SignedString([]byte(config.App.JWTRefreshSecret))
	if err != nil {
		return "", "", err
	}

	return accessString, refreshString, nil
}

func ValidateToken(tokenStr string, isRefresh bool) (int, error) {
	secret := config.App.JWTSecret
	expectedType := "access"
	if isRefresh {
		secret = config.App.JWTRefreshSecret
		expectedType = "refresh"
	}
	if len(secret) == 0 {
		return 0, errors.New("JWT secret not configured")
	}

	token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return []byte(secret), nil
	})
	if err != nil || !token.Valid {
		return 0, errors.New("invalid token")
	}
	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return 0, errors.New("invalid claims")
	}

	if tokenType, ok := claims["token_type"].(string); ok && tokenType != expectedType {
		return 0, errors.New("invalid token type")
	}

	sub, ok := claims["sub"].(float64)
	if !ok {
		return 0, errors.New("invalid subject claim")
	}
	return int(sub), nil
}

func GeneratePasswordResetToken(email string) (string, error) {
	if len(config.App.JWTSecret) == 0 {
		return "", errors.New("JWT_SECRET not set")
	}

	claims := jwt.MapClaims{
		"sub":        email,
		"exp":        time.Now().Add(15 * time.Minute).Unix(),
		"iat":        time.Now().Unix(),
		"iss":        "elrashad-api",
		"token_type": "reset",
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(config.App.JWTSecret))
}

func ValidatePasswordResetToken(tokenStr string) (string, error) {
	secret := config.App.JWTSecret
	if len(secret) == 0 {
		return "", errors.New("JWT secret not configured")
	}

	token, err := jwt.Parse(tokenStr, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, jwt.ErrSignatureInvalid
		}
		return []byte(secret), nil
	})
	if err != nil || !token.Valid {
		return "", errors.New("invalid or expired reset token")
	}
	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return "", errors.New("invalid claims")
	}

	if tokenType, ok := claims["token_type"].(string); !ok || tokenType != "reset" {
		return "", errors.New("invalid token type")
	}

	email, ok := claims["sub"].(string)
	if !ok || len(email) == 0 {
		return "", errors.New("invalid subject claim")
	}
	return email, nil
}
