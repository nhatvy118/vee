# vee

Trang cá nhân tĩnh của Nhật Vy: giới thiệu, dự án, kỷ niệm (ảnh) và bài viết. Không có server, không có database: mọi nội dung là file trong repo, build ra HTML/JS tĩnh.

```
content/*.md ──build──► file tĩnh (React) ──► Trình duyệt
                                         └── ảnh: cạnh file .md hoặc URL storage
```

## Chạy ở máy

```sh
npm install
npm run dev        # http://localhost:5173
```

## Cấu trúc

```
content/          nội dung, mỗi mục một thư mục (xem bảng dưới)
src/
├── content/      đọc file .md trong content/ thành dữ liệu
├── components/   Layout, thẻ dự án/bài viết/ảnh
├── pages/        mỗi trang một file
└── lib/          định dạng ngày, render Markdown
public/           file tĩnh (favicon)
```

## Sửa nội dung

Mỗi mục là một thư mục riêng trong `content/`. Thêm hoặc sửa một file `.md` là xong; file bắt đầu bằng `_` là mẫu, không lên web.

| Thư mục | Một file = | URL |
|---|---|---|
| `about/about.md` | thông tin cá nhân (front matter) + giới thiệu (nội dung) | `/about`, trang chủ |
| `experience/` | một nơi làm hoặc trường học, hiện dạng timeline | `/about` |
| `projects/projects.md` | repo GitHub cần ẩn; danh sách dự án lấy trực tiếp từ GitHub | `/projects` |
| `posts/` | một bài viết | `/blog/<tên-file>` |
| `memories/` | một kỷ niệm, mỗi ảnh trong file là một ảnh trong album | `/memories` |

Ảnh đặt cạnh file `.md` (`![chú thích](./anh.jpg)`) hoặc lấy từ storage bằng URL đầy đủ.

## Kiểm tra và build

```sh
npm run lint
npm run build      # ra dist/
```

## Deploy

`dist/` là site tĩnh, host miễn phí được trên Vercel, Netlify hoặc Cloudflare Pages (build `npm run build`, output `dist`). Site dùng client-side routing nên cần rewrite mọi đường dẫn về `/index.html` để mở thẳng `/blog/<slug>` không bị 404.
