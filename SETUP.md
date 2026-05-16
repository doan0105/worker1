# Đồ Đạc Của Tôi — Hướng dẫn cài đặt

## Yêu cầu
- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Tài khoản Supabase (miễn phí)
- Tài khoản Anthropic (Claude API key)

---

## Bước 1: Cài đặt Supabase

1. Tạo project mới tại https://supabase.com
2. Vào **SQL Editor**, chạy file `supabase/schema.sql`
3. Chạy tiếp `supabase/storage.sql` để tạo bucket ảnh
4. Vào **Project Settings → API**, copy:
   - `Project URL` → `EXPO_PUBLIC_SUPABASE_URL`
   - `anon public` key → `EXPO_PUBLIC_SUPABASE_ANON_KEY`

## Bước 2: Lấy Claude API Key

1. Vào https://console.anthropic.com
2. Tạo API key mới
3. Copy key → `EXPO_PUBLIC_CLAUDE_API_KEY`

## Bước 3: Tạo file .env

```bash
cp .env.example .env
```

Mở `.env` và điền các giá trị:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_CLAUDE_API_KEY=sk-ant-...
```

## Bước 4: Cài dependencies và chạy app

```bash
npm install
npx expo start
```

Scan QR code bằng app **Expo Go** trên điện thoại.

---

## Cách dùng app

### 📷 Chụp ảnh phòng/kho
1. Mở tab **"Thêm đồ"**
2. Chọn **"Chụp ảnh phòng / kho"**
3. Chụp ảnh căn phòng hoặc khu lưu trữ
4. Claude AI sẽ tự nhận diện đồ vật trong ảnh (~5-10 giây)
5. Xem danh sách, bật/tắt, chỉnh sửa tên, chọn phòng → **Lưu**

### ✍️ Chụp chữ viết tay
1. Viết danh sách đồ vật + vị trí ra giấy
2. Chọn **"Chụp chữ viết tay"**
3. Claude đọc và trích xuất thông tin

### 🎤 Nhập bằng giọng nói
1. Chọn **"Nhập bằng giọng / văn bản"**
2. Gõ hoặc dùng mic trên bàn phím điện thoại
3. Ví dụ: *"Sạc điện thoại để trong ngăn kéo bàn làm việc"*

### 🔍 Tìm kiếm
- Tab **"Tìm kiếm"** → gõ tên đồ vật
- Tab **"Theo phòng"** → duyệt theo khu vực

---

## Chi phí ước tính

| Dịch vụ | Miễn phí | Chi phí nếu vượt |
|---------|----------|-----------------|
| Supabase | 500MB DB, 1GB Storage | ~$25/tháng |
| Claude API | Không miễn phí | ~$0.003/ảnh phân tích |

Với mức dùng cá nhân (~100 ảnh/tháng) → khoảng **$0.30/tháng** cho Claude API.
