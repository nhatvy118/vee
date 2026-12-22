# vee

Trang cá nhân của Nhật Vy: giới thiệu, dự án, kỷ niệm (ảnh) và bài viết.

| Thư mục | Vai trò |
|---|---|
| `frontend/` | Vite + React + TypeScript. Nội dung tĩnh (giới thiệu, kỹ năng, hành trình, dự án) nằm ở `src/content/profile.ts`. |
| `backend/` | Server Go (thư viện chuẩn) + SQLite. Lưu bài viết, kỷ niệm và ảnh tải lên. |

```
Trình duyệt ──► frontend (React) ──/api, /uploads──► backend (Go) ──► SQLite (data/vee.db)
                                                              └──► ảnh (data/uploads/)
```

## Chạy ở máy

```sh
# backend: cổng 8080, dữ liệu trong backend/data
cd backend
ADMIN_TOKEN='một-chuỗi-bí-mật-dài-ít-nhất-16-ký-tự' go run .

# frontend: cổng 5173, tự proxy /api và /uploads sang backend
cd frontend
npm install
npm run dev
```

Mở http://localhost:5173/admin, nhập `ADMIN_TOKEN` để đăng bài và tải ảnh. Khoá chỉ lưu trên trình duyệt đó; backend kiểm tra khoá ở mọi thao tác ghi.

## Biến môi trường backend

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `ADMIN_TOKEN` | (bắt buộc, ≥ 16 ký tự) | Khoá cho các thao tác ghi |
| `ADDR` | `:8080` | Địa chỉ lắng nghe |
| `DATA_DIR` | `./data` | Nơi chứa `vee.db` và `uploads/` |

## API

| Method | Đường dẫn | Ghi chú |
|---|---|---|
| GET | `/api/posts?limit=&cursor=` | Danh sách bài (không kèm nội dung), phân trang |
| GET | `/api/posts/{slug}` | Một bài, nội dung Markdown |
| POST / PUT / DELETE | `/api/posts`, `/api/posts/{slug}` | Cần admin |
| GET | `/api/memories?limit=&cursor=` | Ảnh xếp theo ngày chụp, mới nhất trước |
| POST | `/api/memories` | Cần admin; multipart `image`, `caption`, `takenOn` (YYYY-MM-DD); JPEG/PNG/WebP/GIF ≤ 10 MB |
| DELETE | `/api/memories/{id}` | Cần admin; xoá cả file ảnh |
| GET | `/uploads/{file}` | Ảnh đã tải lên |

## Kiểm tra

```sh
cd backend && go vet ./... && go test ./...
cd frontend && npm run lint && npm run build
```

## Triển khai

Build frontend (`npm run build` → `frontend/dist`), chạy backend, rồi đặt một reverse proxy (Caddy/Nginx) phục vụ `dist/` và chuyển `/api`, `/uploads` sang backend. Sao lưu thư mục `DATA_DIR` vì đó là toàn bộ dữ liệu.
