package main

import (
	"context"
	"errors"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"
)

func main() {
	if err := run(); err != nil {
		slog.Error("server stopped", "err", err)
		os.Exit(1)
	}
}

func run() error {
	addr := envOr("ADDR", ":8080")
	dataDir := envOr("DATA_DIR", "./data")
	token := os.Getenv("ADMIN_TOKEN")
	if len(token) < 16 {
		return errors.New("ADMIN_TOKEN must be set and at least 16 characters")
	}

	uploadDir := dataDir + "/uploads"
	if err := os.MkdirAll(uploadDir, 0o755); err != nil {
		return err
	}
	store, err := openStore(dataDir + "/vee.db")
	if err != nil {
		return err
	}
	defer store.Close()

	api := &API{store: store, uploadDir: uploadDir, adminToken: token, now: time.Now}
	srv := &http.Server{Addr: addr, Handler: api.Routes(), ReadHeaderTimeout: 10 * time.Second}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go func() {
		<-ctx.Done()
		shutdown, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		srv.Shutdown(shutdown)
	}()

	slog.Info("listening", "addr", addr, "data", dataDir)
	if err := srv.ListenAndServe(); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

func envOr(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
