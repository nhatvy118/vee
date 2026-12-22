package main

import (
	"context"
	"database/sql"
	"errors"
	"fmt"
	"time"

	_ "modernc.org/sqlite"
)

var errNotFound = errors.New("not found")

type Post struct {
	ID          int64     `json:"id"`
	Slug        string    `json:"slug"`
	Title       string    `json:"title"`
	Summary     string    `json:"summary"`
	Body        string    `json:"body,omitempty"`
	PublishedAt time.Time `json:"publishedAt"`
	UpdatedAt   time.Time `json:"updatedAt"`
}

type Memory struct {
	ID        int64     `json:"id"`
	Image     string    `json:"image"`
	Caption   string    `json:"caption"`
	TakenOn   string    `json:"takenOn"`
	CreatedAt time.Time `json:"createdAt"`
}

type Store struct{ db *sql.DB }

const schema = `
CREATE TABLE IF NOT EXISTS posts (
	id           INTEGER PRIMARY KEY AUTOINCREMENT,
	slug         TEXT NOT NULL UNIQUE,
	title        TEXT NOT NULL,
	summary      TEXT NOT NULL DEFAULT '',
	body         TEXT NOT NULL,
	published_at INTEGER NOT NULL,
	updated_at   INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS memories (
	id         INTEGER PRIMARY KEY AUTOINCREMENT,
	image      TEXT NOT NULL,
	caption    TEXT NOT NULL DEFAULT '',
	taken_on   TEXT NOT NULL,
	created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS memories_taken_on ON memories(taken_on DESC, id DESC);
`

func openStore(path string) (*Store, error) {
	db, err := sql.Open("sqlite", path+"?_pragma=journal_mode(WAL)&_pragma=busy_timeout(5000)&_pragma=foreign_keys(1)")
	if err != nil {
		return nil, fmt.Errorf("open sqlite: %w", err)
	}
	db.SetMaxOpenConns(1)
	if _, err := db.Exec(schema); err != nil {
		db.Close()
		return nil, fmt.Errorf("migrate: %w", err)
	}
	return &Store{db: db}, nil
}

func (s *Store) Close() error { return s.db.Close() }

// ListPosts returns posts newest first, without body, using id as the keyset cursor.
func (s *Store) ListPosts(ctx context.Context, before int64, limit int) ([]Post, error) {
	rows, err := s.db.QueryContext(ctx,
		`SELECT id, slug, title, summary, published_at, updated_at FROM posts
		 WHERE (? = 0 OR id < ?) ORDER BY id DESC LIMIT ?`, before, before, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	posts := []Post{}
	for rows.Next() {
		var p Post
		var pub, upd int64
		if err := rows.Scan(&p.ID, &p.Slug, &p.Title, &p.Summary, &pub, &upd); err != nil {
			return nil, err
		}
		p.PublishedAt, p.UpdatedAt = time.Unix(pub, 0).UTC(), time.Unix(upd, 0).UTC()
		posts = append(posts, p)
	}
	return posts, rows.Err()
}

func (s *Store) GetPost(ctx context.Context, slug string) (Post, error) {
	var p Post
	var pub, upd int64
	err := s.db.QueryRowContext(ctx,
		`SELECT id, slug, title, summary, body, published_at, updated_at FROM posts WHERE slug = ?`, slug).
		Scan(&p.ID, &p.Slug, &p.Title, &p.Summary, &p.Body, &pub, &upd)
	if errors.Is(err, sql.ErrNoRows) {
		return p, errNotFound
	}
	p.PublishedAt, p.UpdatedAt = time.Unix(pub, 0).UTC(), time.Unix(upd, 0).UTC()
	return p, err
}

func (s *Store) CreatePost(ctx context.Context, p Post, now time.Time) (Post, error) {
	res, err := s.db.ExecContext(ctx,
		`INSERT INTO posts (slug, title, summary, body, published_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
		p.Slug, p.Title, p.Summary, p.Body, now.Unix(), now.Unix())
	if err != nil {
		return p, err
	}
	p.ID, _ = res.LastInsertId()
	p.PublishedAt, p.UpdatedAt = now.UTC().Truncate(time.Second), now.UTC().Truncate(time.Second)
	return p, nil
}

func (s *Store) UpdatePost(ctx context.Context, slug string, p Post, now time.Time) error {
	res, err := s.db.ExecContext(ctx,
		`UPDATE posts SET title = ?, summary = ?, body = ?, updated_at = ? WHERE slug = ?`,
		p.Title, p.Summary, p.Body, now.Unix(), slug)
	if err != nil {
		return err
	}
	return requireOneRow(res)
}

func (s *Store) DeletePost(ctx context.Context, slug string) error {
	res, err := s.db.ExecContext(ctx, `DELETE FROM posts WHERE slug = ?`, slug)
	if err != nil {
		return err
	}
	return requireOneRow(res)
}

// ListMemories returns memories by taken date, newest first. The cursor is the last memory id
// seen; ties on taken_on are broken by id so pages never overlap.
func (s *Store) ListMemories(ctx context.Context, before int64, limit int) ([]Memory, error) {
	rows, err := s.db.QueryContext(ctx,
		`SELECT id, image, caption, taken_on, created_at FROM memories
		 WHERE (? = 0 OR (taken_on, id) < (SELECT taken_on, id FROM memories WHERE id = ?))
		 ORDER BY taken_on DESC, id DESC LIMIT ?`, before, before, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	memories := []Memory{}
	for rows.Next() {
		var m Memory
		var created int64
		if err := rows.Scan(&m.ID, &m.Image, &m.Caption, &m.TakenOn, &created); err != nil {
			return nil, err
		}
		m.CreatedAt = time.Unix(created, 0).UTC()
		memories = append(memories, m)
	}
	return memories, rows.Err()
}

func (s *Store) CreateMemory(ctx context.Context, m Memory, now time.Time) (Memory, error) {
	res, err := s.db.ExecContext(ctx,
		`INSERT INTO memories (image, caption, taken_on, created_at) VALUES (?, ?, ?, ?)`,
		m.Image, m.Caption, m.TakenOn, now.Unix())
	if err != nil {
		return m, err
	}
	m.ID, _ = res.LastInsertId()
	m.CreatedAt = now.UTC().Truncate(time.Second)
	return m, nil
}

// DeleteMemory removes the row and returns the image file name so the caller can remove the file.
func (s *Store) DeleteMemory(ctx context.Context, id int64) (string, error) {
	var image string
	err := s.db.QueryRowContext(ctx, `DELETE FROM memories WHERE id = ? RETURNING image`, id).Scan(&image)
	if errors.Is(err, sql.ErrNoRows) {
		return "", errNotFound
	}
	return image, err
}

func requireOneRow(res sql.Result) error {
	n, err := res.RowsAffected()
	if err != nil {
		return err
	}
	if n == 0 {
		return errNotFound
	}
	return nil
}
