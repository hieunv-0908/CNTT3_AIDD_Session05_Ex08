# Nhật ký giao việc

- **Dự án:** `starter-booking-app` — Bài tập *"Số lịch trong ngày trên màn Phòng họp"*
- **Mục tiêu:** Thêm 1 ô chọn ngày (mặc định `14/12/2026` / `2026-12-14`) và hiển thị số lịch đặt chưa hủy theo ngày đang chọn trên từng thẻ phòng (kể cả khi bằng `0`), đọc từ dữ liệu thật của ứng dụng.
- **Phạm vi & ràng buộc:** Chỉ sửa 2 tệp (`src/Rooms.jsx`, `src/styles.css`); không thêm icon, bộ lọc, tìm kiếm, badge phụ; không sửa logic đặt/hủy lịch, schema DB, backend hay màn hình khác; không đổi bố cục tổng thể.

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | Giai đoạn 1: Khảo sát gói tài nguyên, chạy `npm run show:bookings`, lập bảng đối chiếu Ground Truth ngày `14/12/2026` & `15/12/2026`, đọc code và đề xuất phương án kỹ thuật (dừng lại chờ xác nhận). | Liệt kê cấu trúc `starter-booking-app`, đọc [templates/ai-log.md](file:///d:/AI-Driven/ss05/homework-session-05-bank/templates/ai-log.md), chạy `npm run show:bookings`, lập bảng đối chiếu 3 phòng cho 2 ngày, và đề xuất chỉ sửa `src/Rooms.jsx` + `src/styles.css` dùng `GET /api/bookings` (lọc sẵn `WHERE b.cancelled_at IS NULL`) và so sánh chuỗi `'YYYY-MM-DD'`. | Đối chiếu trực tiếp output `npm run show:bookings` (3 bản ghi gốc) với bảng đếm thủ công; rà soát phương án không chạm backend/schema/màn khác và đã xác nhận duyệt phương án. |
| 2 | Giai đoạn 2: *"Tôi đồng ý với phương án bạn vừa đề xuất... Hãy thực hiện trọn gói Giai đoạn 2: 1. Triển khai code... 2. Kiểm thử & Đối chiếu dữ liệu thật... 3. Kiểm tra sạch phạm vi (Git Audit)... 4. Tổng hợp bài nộp..."* | Sửa `src/Rooms.jsx` và `src/styles.css`, chạy `npm run build` sạch (`✓ built in 2.78s`), kiểm thử trình duyệt thật cho ngày `14/12/2026`, `15/12/2026`, hủy lịch `#1`, đặt thêm lịch mới cho `Phòng Mai` ngày `14/12/2026`, khôi phục `server/data.db` sạch về 3 bản ghi gốc, kiểm tra phạm vi tệp sửa đổi và điền `ai-log.md`. | Kiểm tra trực tiếp các dòng hiển thị trên UI ở từng mốc (`14/12/2026`, `15/12/2026`, sau hủy, sau thêm), đối chiếu `npm run show:bookings`, kiểm tra `npm run build` và danh sách tệp thay đổi. |

## 2. Bảng đối chiếu dữ liệu thật (`npm run show:bookings`)

Dữ liệu khởi tạo gốc từ `npm run show:bookings`:

| id | room_id | owner | title | date | start_time | end_time | cancelled_at |
|---|---|---|---|---|---|---|---|
| 1 | 1 (`Phòng Sen`) | `Nam` | `Họp nhóm tuần` | `2026-12-14` | `09:00` | `10:00` | `null` |
| 2 | 3 (`Phòng Mai`) | `Nam` | `Demo cho khách` | `2026-12-15` | `14:00` | `15:30` | `null` |
| 3 | 2 (`Phòng Trúc`) | `Hà` | `Phỏng vấn` | `2026-12-14` | `13:30` | `14:30` | `null` |

Bảng số lịch chưa hủy (`cancelled_at IS NULL`) theo từng phòng:

| Phòng | `14/12/2026` (`2026-12-14`) | `15/12/2026` (`2026-12-15`) |
|---|---|---|
| Phòng Sen (`id=1`) | **1** | **0** |
| Phòng Trúc (`id=2`) | **1** | **0** |
| Phòng Mai (`id=3`) | **0** | **1** |

- Lịch bị loại do đã hủy ở dữ liệu gốc: `0` (chưa có dòng nào có `cancelled_at` khác `null`).

## 3. Phương án kỹ thuật đã duyệt & Tệp thay đổi

- **Phương án được duyệt:**
  - Gọi song song `GET /api/rooms` và `GET /api/bookings` (không truyền `?owner=...` để đếm đủ lịch của mọi người đặt; backend đã lọc `WHERE b.cancelled_at IS NULL`, frontend kiểm tra phòng ngừa thêm `!booking.cancelledAt`).
  - Khởi tạo state `selectedDate = '2026-12-14'` và so sánh trực tiếp theo chuỗi `'YYYY-MM-DD'` (`booking.date === selectedDate && booking.roomId === room.id`) để tránh lệch múi giờ UTC vs `+07:00`.
  - Đặt `<input type="date">` trong `.rooms-toolbar` phía trên `.room-grid` và hiển thị `{bookingCount} lịch trong ngày` ngay dưới `.room-capacity` trên mỗi `.room-card` (hiển thị đầy đủ cả khi bằng `0`).
- **Tệp đã sửa:** `src/Rooms.jsx`, `src/styles.css`. Không sửa `server/db.js`, `server/index.js`, `server/show-bookings.js`, `src/BookingForm.jsx`, `src/MyBookings.jsx`, `src/main.jsx`.

## 4. Kết quả kiểm thử thực tế

| Kịch bản kiểm thử | Phòng Sen | Phòng Trúc | Phòng Mai | Kết quả |
|---|---|---|---|---|
| 1. Mặc định `14/12/2026` (`2026-12-14`) | `1 lịch trong ngày` | `1 lịch trong ngày` | `0 lịch trong ngày` | Khớp 100% Ground Truth |
| 2. Đổi sang `15/12/2026` (`2026-12-15`) | `0 lịch trong ngày` | `0 lịch trong ngày` | `1 lịch trong ngày` | Tự động cập nhật, khớp 100% |
| 3a. Hủy lịch `#1` (`Phòng Sen`, `14/12/2026`) | `0 lịch trong ngày` (giảm 1) | `1 lịch trong ngày` | `0 lịch trong ngày` | Khớp `show:bookings` (`cancelled_at = '2026-12-11T09:06:48.993Z'`) |
| 3b. Đặt thêm lịch mới cho `Phòng Mai` ngày `14/12/2026` (`10:00–11:00`) | `0 lịch trong ngày` | `1 lịch trong ngày` | `1 lịch trong ngày` (tăng 1) | Khớp `show:bookings` (`id=4`, `cancelled_at = null`) |

- Sau khi kiểm thử xong, đã xóa `server/data.db` và chạy `npm run show:bookings` để khôi phục dữ liệu về đúng 3 bản ghi gốc ban đầu.

## 5. Một chỗ agent làm lệch hoặc làm thiếu

- Không phát hiện lệch phạm vi hay sai sót ở tính năng bàn giao: cả 2 lần kiểm tra đều bám đúng 2 tệp `src/Rooms.jsx` và `src/styles.css`, không thêm thành phần ngoài yêu cầu, `npm run build` thành công (`31 modules transformed`), và 4/4 kịch bản kiểm thử khớp dữ liệu thật.
- Ghi chú kỹ thuật về kiểm tra git: thư mục dự án chưa được khởi tạo git repository (`.git` chưa tồn tại nên `git status` báo `fatal: not a git repository`); đã kiểm tra trực tiếp dấu thời gian tệp nguồn trong `starter-booking-app` xác nhận chỉ có `src/Rooms.jsx` và `src/styles.css` được chỉnh sửa (cùng `package-lock.json` cập nhật khi cài đặt `npm install`).
