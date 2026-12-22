# vee

Trang cá nhân tĩnh của Nhật Vy: giới thiệu, dự án, kỷ niệm (ảnh) và bài viết. Không có server, không có database: mọi nội dung là file trong repo, build ra HTML/JS tĩnh.

```
frontend/content/*.md ──build──► file tĩnh (React) ──► Trình duyệt
                                         └── ảnh: cạnh file .md hoặc URL storage
```

## Chạy ở máy

```sh
cd frontend
npm install
npm run dev        # http://localhost:5173
```

## Sửa nội dung

Mỗi mục là một thư mục riêng trong `frontend/content/`. Thêm hoặc sửa một file `.md` là xong; file bắt đầu bằng `_` là mẫu, không lên web.

| Thư mục | Một file = | URL |
|---|---|---|
| `about/about.md` | thông tin cá nhân (front matter) + giới thiệu (nội dung) | `/about`, trang chủ, footer |
| `work/` | một dự án | `/work/<tên-file>` |
| `posts/` | một bài viết | `/blog/<tên-file>` |
| `memories/` | một kỷ niệm, mỗi ảnh trong file là một ảnh trong album | `/memories` |

Ảnh đặt cạnh file `.md` (`![chú thích](./anh.jpg)`) hoặc lấy từ storage bằng URL đầy đủ.

## Kiểm tra và build

```sh
cd frontend
npm run lint
npm run build      # ra frontend/dist
```

## Deploy

`frontend/dist` là site tĩnh, host miễn phí được trên Vercel, Netlify hoặc Cloudflare Pages (root directory `frontend`, build `npm run build`, output `dist`). Site dùng client-side routing nên cần rewrite mọi đường dẫn về `/index.html` để mở thẳng `/blog/<slug>` không bị 404.
