package main

import (
	"database/sql"
	"fmt"
	"log"
	"time"

	_ "github.com/lib/pq"
)

// openDB connects to Postgres and retries for up to 30s so the API can start
// alongside the db container without racing it.
func openDB() (*sql.DB, error) {
	if getenv("DB_PASSWORD", "") == "" {
		return nil, fmt.Errorf("DB_PASSWORD not set — did you copy .env.example to .env?")
	}

	// sslmode=disable is fine on a private docker network — turn this on for any DB you don't fully control.
	dsn := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		getenv("DB_HOST", "localhost"),
		getenv("DB_PORT", "5432"),
		getenv("DB_USER", "tasks"),
		getenv("DB_PASSWORD", ""),
		getenv("DB_NAME", "tasksdb"),
	)

	db, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, err
	}

	deadline := time.Now().Add(30 * time.Second)
	for {
		if err = db.Ping(); err == nil {
			log.Println("db: connected")
			return db, nil
		}
		if time.Now().After(deadline) {
			return nil, fmt.Errorf("db not reachable after 30s: %w", err)
		}
		log.Printf("db: waiting (%v)", err)
		time.Sleep(time.Second)
	}
}
