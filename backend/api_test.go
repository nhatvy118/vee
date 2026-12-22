package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"mime/multipart"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"
)

const testToken = "test-token-0123456789"

// 1x1 transparent PNG.
var pngBytes = []byte("\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\rIDATx\x9cc\xf8\x0f\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82")

func newTestServer(t *testing.T) (*httptest.Server, string) {
	t.Helper()
	dir := t.TempDir()
	store, err := openStore(filepath.Join(dir, "vee.db"))
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { store.Close() })
	clock := time.Date(2026, 12, 22, 9, 0, 0, 0, time.UTC)
	api := &API{store: store, uploadDir: dir, adminToken: testToken, now: func() time.Time { clock = clock.Add(time.Minute); return clock }}
	srv := httptest.NewServer(api.Routes())
	t.Cleanup(srv.Close)
	return srv, dir
}

func do(t *testing.T, method, url, contentType string, body []byte, admin bool) (int, []byte) {
	t.Helper()
	req, _ := http.NewRequest(method, url, bytes.NewReader(body))
	if contentType != "" {
		req.Header.Set("Content-Type", contentType)
	}
	if admin {
		req.Header.Set("Authorization", "Bearer "+testToken)
	}
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer res.Body.Close()
	var buf bytes.Buffer
	buf.ReadFrom(res.Body)
	return res.StatusCode, buf.Bytes()
}

func TestPostLifecycle(t *testing.T) {
	srv, _ := newTestServer(t)
	body := []byte(`{"slug":"hello-world","title":"Hello","summary":"First","body":"# Hi"}`)

	if code, _ := do(t, "POST", srv.URL+"/api/posts", "application/json", body, false); code != http.StatusUnauthorized {
		t.Fatalf("create without token = %d, want 401", code)
	}
	if code, out := do(t, "POST", srv.URL+"/api/posts", "application/json", body, true); code != http.StatusCreated {
		t.Fatalf("create = %d %s", code, out)
	}
	if code, _ := do(t, "POST", srv.URL+"/api/posts", "application/json", body, true); code != http.StatusConflict {
		t.Fatalf("duplicate slug = %d, want 409", code)
	}
	if code, _ := do(t, "POST", srv.URL+"/api/posts", "application/json", []byte(`{"slug":"Bad Slug","title":"x","body":"y"}`), true); code != http.StatusBadRequest {
		t.Fatalf("bad slug = %d, want 400", code)
	}

	code, out := do(t, "PUT", srv.URL+"/api/posts/hello-world", "application/json", []byte(`{"title":"Hello again","body":"updated"}`), true)
	var post Post
	json.Unmarshal(out, &post)
	if code != http.StatusOK || post.Title != "Hello again" || post.Body != "updated" {
		t.Fatalf("update = %d %s", code, out)
	}

	if code, _ := do(t, "DELETE", srv.URL+"/api/posts/hello-world", "", nil, true); code != http.StatusNoContent {
		t.Fatalf("delete = %d", code)
	}
	if code, _ := do(t, "GET", srv.URL+"/api/posts/hello-world", "", nil, false); code != http.StatusNotFound {
		t.Fatalf("get deleted = %d, want 404", code)
	}
}

func TestPostsPaginate(t *testing.T) {
	srv, _ := newTestServer(t)
	for i := 1; i <= 5; i++ {
		body := fmt.Appendf(nil, `{"slug":"post-%d","title":"Post %d","body":"b"}`, i, i)
		if code, out := do(t, "POST", srv.URL+"/api/posts", "application/json", body, true); code != http.StatusCreated {
			t.Fatalf("create %d = %d %s", i, code, out)
		}
	}

	var seen []string
	url := srv.URL + "/api/posts?limit=2"
	for pages := 0; pages < 5; pages++ {
		_, out := do(t, "GET", url, "", nil, false)
		var res pageResult[Post]
		if err := json.Unmarshal(out, &res); err != nil {
			t.Fatal(err)
		}
		for _, p := range res.Items {
			if p.Body != "" {
				t.Fatal("list must not include body")
			}
			seen = append(seen, p.Slug)
		}
		if res.NextCursor == nil {
			break
		}
		url = fmt.Sprintf("%s/api/posts?limit=2&cursor=%d", srv.URL, *res.NextCursor)
	}
	if got := strings.Join(seen, ","); got != "post-5,post-4,post-3,post-2,post-1" {
		t.Fatalf("pages = %s", got)
	}
}

func multipartMemory(t *testing.T, image []byte, takenOn, caption string) (string, []byte) {
	t.Helper()
	var buf bytes.Buffer
	mw := multipart.NewWriter(&buf)
	mw.WriteField("takenOn", takenOn)
	mw.WriteField("caption", caption)
	fw, _ := mw.CreateFormFile("image", "photo.png")
	fw.Write(image)
	mw.Close()
	return mw.FormDataContentType(), buf.Bytes()
}

func TestMemoryUploadAndDelete(t *testing.T) {
	srv, dir := newTestServer(t)

	ct, body := multipartMemory(t, []byte("not an image at all"), "2026-12-01", "x")
	if code, _ := do(t, "POST", srv.URL+"/api/memories", ct, body, true); code != http.StatusBadRequest {
		t.Fatalf("non-image upload = %d, want 400", code)
	}
	ct, body = multipartMemory(t, pngBytes, "01/12/2026", "x")
	if code, _ := do(t, "POST", srv.URL+"/api/memories", ct, body, true); code != http.StatusBadRequest {
		t.Fatalf("bad date = %d, want 400", code)
	}

	ct, body = multipartMemory(t, pngBytes, "2026-12-01", "Đà Lạt")
	code, out := do(t, "POST", srv.URL+"/api/memories", ct, body, true)
	if code != http.StatusCreated {
		t.Fatalf("upload = %d %s", code, out)
	}
	var m Memory
	json.Unmarshal(out, &m)
	if m.Caption != "Đà Lạt" || !imagePattern.MatchString(m.Image) {
		t.Fatalf("memory = %+v", m)
	}

	if code, img := do(t, "GET", srv.URL+"/uploads/"+m.Image, "", nil, false); code != http.StatusOK || !bytes.Equal(img, pngBytes) {
		t.Fatalf("serve upload = %d", code)
	}
	if code, _ := do(t, "GET", srv.URL+"/uploads/..%2Fvee.db", "", nil, false); code != http.StatusNotFound {
		t.Fatalf("traversal = %d, want 404", code)
	}

	if code, _ := do(t, "DELETE", fmt.Sprintf("%s/api/memories/%d", srv.URL, m.ID), "", nil, true); code != http.StatusNoContent {
		t.Fatalf("delete = %d", code)
	}
	if _, err := os.Stat(filepath.Join(dir, m.Image)); !os.IsNotExist(err) {
		t.Fatal("image file must be removed")
	}
}

func TestMemoriesOrderByTakenOn(t *testing.T) {
	srv, _ := newTestServer(t)
	for _, d := range []string{"2025-06-01", "2026-03-01", "2026-03-01", "2024-01-01"} {
		ct, body := multipartMemory(t, pngBytes, d, d)
		if code, out := do(t, "POST", srv.URL+"/api/memories", ct, body, true); code != http.StatusCreated {
			t.Fatalf("upload = %d %s", code, out)
		}
	}
	var got []string
	url := srv.URL + "/api/memories?limit=1"
	for i := 0; i < 6; i++ {
		_, out := do(t, "GET", url, "", nil, false)
		var res pageResult[Memory]
		json.Unmarshal(out, &res)
		for _, m := range res.Items {
			got = append(got, fmt.Sprintf("%s#%d", m.TakenOn, m.ID))
		}
		if res.NextCursor == nil {
			break
		}
		url = fmt.Sprintf("%s/api/memories?limit=1&cursor=%d", srv.URL, *res.NextCursor)
	}
	want := "2026-03-01#3,2026-03-01#2,2025-06-01#1,2024-01-01#4"
	if strings.Join(got, ",") != want {
		t.Fatalf("order = %s, want %s", strings.Join(got, ","), want)
	}
}
