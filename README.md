# Vẽ Đi Đừng Ngại!

Trò chơi chuyền sổ tiếng Việt cho 3–12 người. Mỗi bạn đặt một câu, người kế tiếp vẽ, người sau đoán. Cả phòng cùng mở từng trang để xem câu chuyện thay đổi ra sao.

## Chạy từ thư mục gốc

Cần Node.js 22.12 trở lên. Đã thử trên Node.js 24.22.3. Các lệnh sau dùng được trong Windows PowerShell và Bash.

```powershell
npm install
npm run dev
```

Mở http://localhost:3000. Chọn **Chơi thử** để tập vẽ một mình. Tạo phòng, mời hai bạn khác qua mã hoặc QR rồi bấm **Bắt đầu**. Nếu tự thử, dùng ba tab mở riêng với tên khác nhau. Tải lại trong cùng tab để giữ phiên. Khi mất mạng, máy chủ đợi 8 giây trước khi chuyển quyền. Nút rời phòng có hiệu lực ngay.

Để chơi qua Wi-Fi, trên máy chạy Windows dùng `ipconfig` tìm IPv4 của máy. Cả nhóm mở cùng địa chỉ dạng `http://192.168.1.20:3000` trong mạng tin cậy. Tạo mã QR từ địa chỉ này. Localhost trỏ về chính thiết bị đang mở trình duyệt. Sao chép và chia sẻ ảnh có thể cần HTTPS. Trong Codex Cloud, dùng bản xem trước của cổng 3000 cho cá nhân. Không dùng localhost của máy cá nhân để vào máy Cloud.

Dừng máy chủ phát triển bằng Ctrl+C trước khi dùng cùng cổng cho bản production.

```powershell
npm run lint
npm test
npm run build
npm start
```

Kiểm tra http://localhost:3000/health. Để thay cổng trong PowerShell chạy `$env:PORT = "4000"` trước khi khởi động. Biến trong .env.example là mẫu, cần đặt qua môi trường chạy.

## Kiểm thử trình duyệt

```powershell
npx playwright install chromium
npm run build
npm run e2e
```

Playwright tự mở máy chủ production ở cổng 3172, dùng Chromium hệ thống nếu có /usr/bin/chromium. Vitest thử luật, tích hợp Socket.IO và bộ nội dung. Chi tiết nằm trong TASKS.md và PROGRESS.md.

## GitHub và Render

1. Kiểm tra `git status`, `git remote -v` và `git diff --cached`. Chỉ thêm mã nguồn và tài liệu. Không đưa tệp .env hoặc khóa riêng lên GitHub. Sau khi commit, dùng `git push -u origin HEAD` khi muốn công bố nhánh.
2. Trên Render chọn New Blueprint, kết nối GitHub, chọn kho và nhánh chứa render.yaml. Hoặc tạo một Node Web Service với `npm ci --include=dev && npm run build` và `npm start`. Dùng một instance. Đặt ORIGIN bằng địa chỉ HTTPS chính xác, không có dấu gạch cuối. Để Render cấp PORT và kết thúc TLS.
3. Xem Build Logs và Logs. Kiểm tra /health và mở hai trình duyệt để kiểm tra cùng mã. Nếu gặp lỗi kết nối, kiểm tra ORIGIN, đường dẫn /socket.io/, hỗ trợ WebSocket Upgrade và HTTP polling trên proxy. Khi dùng tên miền riêng, cấu hình DNS và đợi chứng chỉ HTTPS trước khi gửi link.
4. Với Google Search Console, thêm thuộc tính Domain và tạo TXT xác minh tại nơi quản lý DNS. Hoặc dùng URL prefix và thẻ meta do Google cấp trong client/index.html, build lại rồi chọn Verify. Chỉ lập chỉ mục trang chủ công khai.

## Dữ liệu và bản quyền

Phòng, tranh và phiếu chỉ ở RAM một tiến trình. Khởi động hoặc triển khai lại sẽ mất phòng. Phòng không có thao tác trong 60 phút bị xóa. Tải PNG trước khi chơi lại. Không ghi mã phiên vào liên kết. Người có mã có thể vào khi phòng mở. Dùng khóa phòng sau khi đủ người. Nếu mở rộng cần kho dùng chung, đồng bộ sự kiện và bộ lập lịch duy nhất cho mỗi phòng.

SVG do dự án tự vẽ. Nhạc nền tạo cho dự án bằng Sound, hiệu ứng tổng hợp bằng Web Audio. Fontsource cung cấp Nunito, Baloo 2 và Patrick Hand theo OFL, Lucide cung cấp biểu tượng theo ISC. Các tệp giấy phép đi kèm từng gói npm.
