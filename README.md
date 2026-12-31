# Vẽ Đi Đừng Ngại!

Chế độ chuyền sổ cũ dành cho 3–12 người. Mỗi bạn đặt một câu, người kế tiếp vẽ, người sau đoán. Cả phòng cùng mở từng trang để xem câu chuyện thay đổi ra sao.

## Thi đấu đồng đội

Trong phòng chờ, chủ phòng vào **Luật phòng → Thể lệ**. Chọn 2–8 đội, số vòng và thời gian. Mỗi người bấm màu đội hoặc để máy chủ tự xếp. **Chia ngẫu nhiên** thay toàn bộ lựa chọn. Các đội phải bằng nhau. Nếu chỉ có 3–5 người, chọn Chuyền sổ cũ.

| Thể lệ | Mỗi đội | Ít nhất | Cách chơi |
|---|---|---|---|
| Tam Sao Thất Bản | 4, 6, 8, 10, 12 | 8 | Thứ tự ngẫu nhiên. Người đầu nhận từ khóa rồi vẽ. Người kế tiếp đoán. Người sau chỉ nhận câu vừa đoán. Lặp lại tới người cuối chốt trong 20 giây. |
| Đồng Tâm Hiệp Lực | 3, 5, 7, 9, 11 | 6 | Một người vẽ, đồng đội xem nét vẽ trực tiếp. Mỗi bạn nhập riêng một câu. Khi tất cả đã gửi hoặc hết giờ, cả đội thấy tên, avatar và câu của nhau. |

Ở Đồng Tâm Hiệp Lực, bấm vào một đáp án để bỏ phiếu. Có thể tự bầu, đổi phiếu, xem số phiếu và chat riêng. Người vẽ chỉ quan sát lúc thảo luận. Không có gợi ý hay phương án do máy thêm. Các câu trùng nhau sau khi bỏ khoảng trắng ở hai đầu và chuyển thành chữ thường được cộng chung khi chốt. Đồng thuận chốt ngay. Hết giờ lấy câu nhiều phiếu nhất, hòa thì thêm 10 giây. Nếu vẫn hòa, không có phiếu hoặc không có câu trả lời, đội nhận 0 điểm. Luân phiên người vẽ trước khi lặp lại.

Các đội nhận cùng từ khóa, lấy ngẫu nhiên từ 30 câu trong máy chủ. Chỉ công bố kết quả khi mọi đội đã chốt. Điểm mỗi vòng được cộng dồn. Khớp sau khi chuẩn hóa dấu và một số từ phụ được 100 điểm, khớp qua từ điển đồng nghĩa giới hạn được 80, trùng ít nhất hai từ và ít nhất một nửa số từ của cả hai câu được 50, còn lại 0. Đội chốt nhanh nhất trong các đội đạt 80 trở lên được cộng 20. Đây là đối chiếu từ, có thể chấm sai ý. Chỉ người đang thi đấu được vào lại phiên cũ trong trận. Chủ phòng bấm **Vòng tiếp theo** hoặc **Chơi lại** khi kết thúc.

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
