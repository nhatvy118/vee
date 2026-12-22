package main

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"os"
	"path/filepath"
	"regexp"
	"strconv"
	"strings"
	"time"
)

const (
	defaultPageSize = 12
	maxPageSize     = 50
	maxUploadBytes  = 10 << 20
)

var (
	slugPattern  = regexp.MustCompile(`^[a-z0-9]+(-[a-z0-9]+)*$`)
	datePattern  = regexp.MustCompile(`^\d{4}-\d{2}-\d{2}$`)
	imagePattern = regexp.MustCompile(`^[a-f0-9]{32}\.(jpg|png|webp|gif)$`)
	imageExt     = map[string]string{"image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif"}
)

type API struct {
	store      *Store
	uploadDir  string
	adminToken string
	now        func() time.Time
}

func (a *API) Routes() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) })

	mux.HandleFunc("GET /api/posts", a.listPosts)
	mux.HandleFunc("GET /api/posts/{slug}", a.getPost)
	mux.HandleFunc("POST /api/posts", a.admin(a.createPost))
	mux.HandleFunc("PUT /api/posts/{slug}", a.admin(a.updatePost))
	mux.HandleFunc("DELETE /api/posts/{slug}", a.admin(a.deletePost))

	mux.HandleFunc("GET /api/memories", a.listMemories)
	mux.HandleFunc("POST /api/memories", a.admin(a.createMemory))
	mux.HandleFunc("DELETE /api/memories/{id}", a.admin(a.deleteMemory))

	mux.HandleFunc("GET /api/session", a.admin(func(w http.ResponseWriter, _ *http.Request) { w.WriteHeader(http.StatusNoContent) }))
	mux.HandleFunc("GET /uploads/{name}", a.serveUpload)
	return logRequests(mux)
}

func (a *API) admin(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		token, ok := strings.CutPrefix(r.Header.Get("Authorization"), "Bearer ")
		if !ok || subtle.ConstantTimeCompare([]byte(token), []byte(a.adminToken)) != 1 {
			writeError(w, http.StatusUnauthorized, "admin token required")
			return
		}
		next(w, r)
	}
}

func (a *API) listPosts(w http.ResponseWriter, r *http.Request) {
	before, limit, err := pageParams(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	posts, err := a.store.ListPosts(r.Context(), before, limit+1)
	if err != nil {
		writeServerError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, page(posts, limit, func(p Post) int64 { return p.ID }))
}

func (a *API) getPost(w http.ResponseWriter, r *http.Request) {
	post, err := a.store.GetPost(r.Context(), r.PathValue("slug"))
	if errors.Is(err, errNotFound) {
		writeError(w, http.StatusNotFound, "post not found")
		return
	}
	if err != nil {
		writeServerError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, post)
}

type postInput struct {
	Slug    string `json:"slug"`
	Title   string `json:"title"`
	Summary string `json:"summary"`
	Body    string `json:"body"`
}

func (in postInput) validate(requireSlug bool) error {
	switch {
	case requireSlug && !slugPattern.MatchString(in.Slug):
		return errors.New("slug must be lowercase letters, digits and single dashes")
	case strings.TrimSpace(in.Title) == "":
		return errors.New("title is required")
	case strings.TrimSpace(in.Body) == "":
		return errors.New("body is required")
	}
	return nil
}

func (a *API) createPost(w http.ResponseWriter, r *http.Request) {
	in, ok := decodePost(w, r, true)
	if !ok {
		return
	}
	post, err := a.store.CreatePost(r.Context(), Post{Slug: in.Slug, Title: in.Title, Summary: in.Summary, Body: in.Body}, a.now())
	if err != nil && strings.Contains(err.Error(), "UNIQUE") {
		writeError(w, http.StatusConflict, "slug already used")
		return
	}
	if err != nil {
		writeServerError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, post)
}

func (a *API) updatePost(w http.ResponseWriter, r *http.Request) {
	in, ok := decodePost(w, r, false)
	if !ok {
		return
	}
	slug := r.PathValue("slug")
	err := a.store.UpdatePost(r.Context(), slug, Post{Title: in.Title, Summary: in.Summary, Body: in.Body}, a.now())
	if errors.Is(err, errNotFound) {
		writeError(w, http.StatusNotFound, "post not found")
		return
	}
	if err != nil {
		writeServerError(w, r, err)
		return
	}
	a.getPost(w, r)
}

func (a *API) deletePost(w http.ResponseWriter, r *http.Request) {
	err := a.store.DeletePost(r.Context(), r.PathValue("slug"))
	if errors.Is(err, errNotFound) {
		writeError(w, http.StatusNotFound, "post not found")
		return
	}
	if err != nil {
		writeServerError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func decodePost(w http.ResponseWriter, r *http.Request, requireSlug bool) (postInput, bool) {
	var in postInput
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&in); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body")
		return in, false
	}
	if err := in.validate(requireSlug); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return in, false
	}
	return in, true
}

func (a *API) listMemories(w http.ResponseWriter, r *http.Request) {
	before, limit, err := pageParams(r)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	memories, err := a.store.ListMemories(r.Context(), before, limit+1)
	if err != nil {
		writeServerError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, page(memories, limit, func(m Memory) int64 { return m.ID }))
}

func (a *API) createMemory(w http.ResponseWriter, r *http.Request) {
	r.Body = http.MaxBytesReader(w, r.Body, maxUploadBytes+(1<<20))
	if err := r.ParseMultipartForm(1 << 20); err != nil {
		writeError(w, http.StatusBadRequest, "upload must be multipart form data under 10 MB")
		return
	}
	defer r.MultipartForm.RemoveAll()

	takenOn := r.FormValue("takenOn")
	if !datePattern.MatchString(takenOn) {
		writeError(w, http.StatusBadRequest, "takenOn must be YYYY-MM-DD")
		return
	}
	file, header, err := r.FormFile("image")
	if err != nil {
		writeError(w, http.StatusBadRequest, "image file is required")
		return
	}
	defer file.Close()
	if header.Size > maxUploadBytes {
		writeError(w, http.StatusRequestEntityTooLarge, "image must be under 10 MB")
		return
	}

	name, err := a.saveImage(file)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	memory, err := a.store.CreateMemory(r.Context(), Memory{Image: name, Caption: strings.TrimSpace(r.FormValue("caption")), TakenOn: takenOn}, a.now())
	if err != nil {
		os.Remove(filepath.Join(a.uploadDir, name))
		writeServerError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, memory)
}

// saveImage checks the file's real content type and writes it under a random name.
func (a *API) saveImage(file io.Reader) (string, error) {
	head := make([]byte, 512)
	n, err := io.ReadFull(file, head)
	if err != nil && !errors.Is(err, io.ErrUnexpectedEOF) {
		return "", errors.New("could not read image")
	}
	ext, ok := imageExt[http.DetectContentType(head[:n])]
	if !ok {
		return "", errors.New("image must be JPEG, PNG, WebP or GIF")
	}
	random := make([]byte, 16)
	rand.Read(random)
	name := hex.EncodeToString(random) + "." + ext

	out, err := os.OpenFile(filepath.Join(a.uploadDir, name), os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o644)
	if err != nil {
		return "", errors.New("could not store image")
	}
	_, err = io.Copy(out, io.MultiReader(strings.NewReader(string(head[:n])), file))
	if closeErr := out.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		os.Remove(out.Name())
		return "", errors.New("could not store image")
	}
	return name, nil
}

func (a *API) deleteMemory(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid id")
		return
	}
	image, err := a.store.DeleteMemory(r.Context(), id)
	if errors.Is(err, errNotFound) {
		writeError(w, http.StatusNotFound, "memory not found")
		return
	}
	if err != nil {
		writeServerError(w, r, err)
		return
	}
	if err := os.Remove(filepath.Join(a.uploadDir, image)); err != nil && !errors.Is(err, os.ErrNotExist) {
		slog.Warn("remove image", "image", image, "err", err)
	}
	w.WriteHeader(http.StatusNoContent)
}

func (a *API) serveUpload(w http.ResponseWriter, r *http.Request) {
	name := r.PathValue("name")
	if !imagePattern.MatchString(name) {
		http.NotFound(w, r)
		return
	}
	w.Header().Set("Cache-Control", "public, max-age=31536000, immutable")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	http.ServeFile(w, r, filepath.Join(a.uploadDir, name))
}

type pageResult[T any] struct {
	Items      []T    `json:"items"`
	NextCursor *int64 `json:"nextCursor"`
}

// page trims the one extra row fetched to learn whether another page exists.
func page[T any](items []T, limit int, id func(T) int64) pageResult[T] {
	res := pageResult[T]{Items: items}
	if len(items) > limit {
		res.Items = items[:limit]
		next := id(items[limit-1])
		res.NextCursor = &next
	}
	return res
}

func pageParams(r *http.Request) (before int64, limit int, err error) {
	limit = defaultPageSize
	if v := r.URL.Query().Get("limit"); v != "" {
		if limit, err = strconv.Atoi(v); err != nil || limit < 1 || limit > maxPageSize {
			return 0, 0, errors.New("limit must be 1-50")
		}
	}
	if v := r.URL.Query().Get("cursor"); v != "" {
		if before, err = strconv.ParseInt(v, 10, 64); err != nil || before < 1 {
			return 0, 0, errors.New("invalid cursor")
		}
	}
	return before, limit, nil
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func writeServerError(w http.ResponseWriter, r *http.Request, err error) {
	slog.Error("request failed", "method", r.Method, "path", r.URL.Path, "err", err)
	writeError(w, http.StatusInternalServerError, "internal error")
}

type statusRecorder struct {
	http.ResponseWriter
	status int
}

func (s *statusRecorder) WriteHeader(code int) {
	s.status = code
	s.ResponseWriter.WriteHeader(code)
}

func logRequests(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		start := time.Now()
		rec := &statusRecorder{ResponseWriter: w, status: http.StatusOK}
		next.ServeHTTP(rec, r)
		slog.Info("request", "method", r.Method, "path", r.URL.Path, "status", rec.status, "ms", time.Since(start).Milliseconds())
	})
}
