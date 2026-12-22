// Nội dung tĩnh của trang: sửa file này để đổi phần giới thiệu, kỹ năng, hành trình và dự án.

export type Work = {
  slug: string
  title: string
  year: string
  role: string
  summary: string
  tags: string[]
  body: string[]
  link?: string
}

export const profile = {
  name: 'Nhật Vy',
  fullName: 'Huỳnh Phan Nhật Vy',
  role: 'Software Engineer',
  intro:
    'Mình xây những hệ thống chạy êm phía sau sản phẩm, thích code gọn, đo được và dễ sửa. Ngoài giờ code, mình chụp ảnh, đi đây đó và viết lại những điều học được.',
  email: 'hello@example.com',
  cv: '',
  socials: [
    { label: 'GitHub', href: 'https://github.com/nhatvy118' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
  ],
  about: [
    'Mình là Nhật Vy, kỹ sư phần mềm. Công việc hằng ngày của mình là thiết kế API, xử lý dữ liệu lớn và giữ cho hệ thống ổn định khi lượng người dùng tăng.',
    'Mình tin vào những thay đổi nhỏ, ship nhanh và đo kết quả thật. Mình thích đọc code của người khác, viết tài liệu ngắn gọn và giải thích vấn đề khó bằng lời đơn giản.',
    'Trang này là nơi mình lưu lại dự án, kỷ niệm và những bài viết cá nhân.',
  ],
  skills: ['Go', 'TypeScript', 'React', 'PostgreSQL', 'MongoDB', 'Kubernetes', 'AWS', 'OpenTelemetry'],
  journey: [
    { period: 'Hiện tại', title: 'Software Engineer', place: 'Cập nhật nơi làm việc của bạn' },
    { period: 'Trước đó', title: 'Vị trí trước', place: 'Cập nhật nơi làm việc trước' },
  ],
}

export const works: Work[] = [
  {
    slug: 'vee',
    title: 'vee — trang cá nhân',
    year: '2026',
    role: 'Thiết kế & phát triển',
    summary: 'Trang cá nhân này: React ở frontend, Go + SQLite ở backend, đăng bài và tải ảnh kỷ niệm ngay trên web.',
    tags: ['React', 'Go', 'SQLite'],
    body: [
      'Mục tiêu là một trang tối giản, dễ đọc, nơi mình tự đăng bài viết và ảnh kỷ niệm mà không cần dịch vụ bên ngoài.',
      'Frontend dùng Vite + React, backend là một server Go nhỏ lưu dữ liệu trong SQLite và ảnh trên đĩa. Danh sách bài và ảnh được phân trang để trang luôn nhẹ.',
    ],
    link: 'https://github.com/nhatvy118/vee',
  },
]
