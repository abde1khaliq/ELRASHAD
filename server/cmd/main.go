package main

import (
	"context"
	"log"

	"github.com/abde1khaliq/elrashad/config"
	db "github.com/abde1khaliq/elrashad/internal/database"
	"github.com/abde1khaliq/elrashad/internal/database/sqlc"
	"github.com/abde1khaliq/elrashad/internal/router"
)

func main() {
	ctx := context.Background()

	config.Load()

	connStr := config.App.PostgresDBUrl
	if connStr == "" {
		log.Fatal("DATABASE_URL is not set")
	}

	pool, err := db.NewPool(ctx, connStr)
	if err != nil {
		log.Fatalf("database connection failed: %v", err)
	}
	defer pool.Close()

	queries := sqlc.New(pool)

	r := router.Setup(queries)
	r.Run(":8080")
}
