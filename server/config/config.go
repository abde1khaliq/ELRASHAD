package config

import (
	"log"
	"os"

	"github.com/joho/godotenv"
)

type Config struct {
	Port             string
	JWTSecret        string
	JWTRefreshSecret string
	PostgresDBUrl    string
}

var App Config

func Load() {
	if err := godotenv.Load(); err != nil {
		log.Println("No .env file found, relying on system environment variables")
	}

	App = Config{
		Port:             getEnv("PORT", "8080"),
		JWTSecret:        getEnv("JWT_SECRET", ""),
		JWTRefreshSecret: getEnv("JWT_REFRESH_SECRET", ""),
		PostgresDBUrl:    getEnv("POSTGRES_DATABASE_URL", ""),
	}
}

func Validate() {
	if App.PostgresDBUrl == "" {
		log.Fatal("POSTGRES_DATABASE_URL is not set")
	}
	if App.JWTSecret == "" {
		log.Fatal("JWT_SECRET must be set")
	}
	if len(App.JWTSecret) < 16 {
		log.Fatal("JWT_SECRET is too short; must be at least 16 characters for security")
	}
	if App.JWTRefreshSecret == "" {
		log.Fatal("JWT_REFRESH_SECRET must be set")
	}
	if len(App.JWTRefreshSecret) < 16 {
		log.Fatal("JWT_REFRESH_SECRET is too short; must be at least 16 characters for security")
	}
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}
