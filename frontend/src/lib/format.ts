// Biến tiêu đề tiếng Việt thành slug ASCII: "Chuyến đi Đà Lạt" -> "chuyen-di-da-lat".
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

const dateFormat = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' })

export const formatDate = (value: string) => dateFormat.format(new Date(value))

export const yearOf = (isoDate: string) => isoDate.slice(0, 4)
