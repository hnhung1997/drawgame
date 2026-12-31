## 25. Quy trình phát triển

| Giai đoạn | Công việc |
|---|---|
| 1 | Phân tích yêu cầu, kiến trúc, dữ liệu, luồng, sự kiện. Tạo TASKS.md, PROGRESS.md và docs/architecture.md. |
| 2 | Khởi tạo client, server, phụ thuộc, TypeScript, build, lint và test. |
| 3 | Tạo bảng màu, chữ, nút, ô nhập, hộp thoại, thông báo, thẻ, màn hình tải, sticker, avatar và Bút Ngố. |
| 4 | Trang chủ, chọn avatar, tên, tạo và vào phòng, hướng dẫn, cài đặt. |
| 5 | Quản lý phòng, Socket.IO, phòng chờ, chat, người chơi, chủ phòng và kết nối lại. |
| 6 | Canvas, công cụ, lịch sử, bản nháp, phát lại, xuất ảnh và cảm ứng. |
| 7 | Trạng thái, phân phối sổ, viết, vẽ, đoán, thời gian và chuyển lượt. Kiểm tra một trận cổ điển đến lúc xem kết quả cơ bản. |
| 8 | Vòng quay, hoạt ảnh, chọn kết quả ở server, 16 ô, tích hợp Canvas, độ khó, tương thích. |
| 9 | Hoàn thiện 9 chế độ, thẻ chọn và tích hợp GameEngine. |
| 10 | Trình chiếu đồng bộ, phát lại, cảm xúc và album. |
| 11 | Bình chọn, danh hiệu, trao giải, chia sẻ và chơi lại. |
| 12 | Chuyển động, âm thanh, tiếng Việt, responsive, khả năng tiếp cận và hiệu năng. |
| 13 | Chạy kiểm thử đơn vị, tích hợp, xuyên suốt, nhiều người, nhiều kích thước màn hình và sửa lỗi. |
| 14 | Build production, chuẩn bị Render, README, tài liệu kiến trúc, xác minh lệnh chạy và tổng kết. |

## 27. Danh sách nghiệm thu

Chỉ đánh dấu khi đã kiểm chứng. Ghi bằng chứng tương ứng vào TASKS.md.

- [x] Cài đặt, dev, build, start và test từ thư mục gốc.
- [ ] Giao diện hoàn chỉnh, nhận diện riêng, desktop và mobile.
- [ ] Bút Ngố, ít nhất 16 avatar, 300 câu gợi ý, 100 biệt danh và 100 câu thoại.
- [x] Phòng thật 3–12 người, mã, liên kết, QR và chat thời gian thực.
- [ ] Canvas đầy đủ công cụ, sử dụng được chuột và cảm ứng.
- [x] Sổ luân chuyển đúng, giới hạn quyền xem, tự nộp và chuyển lượt sớm.
- [ ] Vòng quay hoạt động với đủ 16 thử thách và phần thưởng.
- [ ] Đủ 9 chế độ chơi và khu luyện tập một mình.
- [ ] Phát lại tranh, công bố đồng bộ và cảm xúc trực tiếp.
- [ ] Bình chọn, trao giải, album, xuất PNG và chia sẻ.
- [ ] Chơi lại và phục hồi sau mất kết nối.
- [ ] Âm thanh, hoạt ảnh và tùy chỉnh cá nhân.
- [x] Kiểm thử tự động, báo cáo thực tế và một trận xuyên suốt.
- [x] Cấu hình Render, hướng dẫn sử dụng, tài liệu kỹ thuật và giới hạn vận hành.

## 28. Bàn giao
- 1 Đã đối chiếu đặc tả và tạo docs/architecture.md
- 2 Đã cài npm, build và kiểm thử xoay sổ
- 3 SVG Bút Ngố, 16 avatar và CSS đã build
- 4 Trang chủ và tùy chọn đã build, chờ kiểm tra kết nối
- 5 Phòng, chat, QR, cấu hình, chuyển quyền và phiên đã build
- 6 Canvas, lịch sử, PNG, Pointer Events và phát lại đã build
- 7 Playwright 3 phiên đến công bố, khôi phục khi reload
- 8 Đã build vòng quay và 16 kết quả, cần thử từng hiệu ứng
- 9 Đã kiểm tra tự chốt 9 chế độ, 336 gợi ý, thêm chơi thử
- 10 Đã build trình chiếu, cảm xúc và xuất sổ
- 11 Đã build bình chọn, 11 danh hiệu, chia sẻ và chơi lại
- 12 Nhạc Sound, âm lượng, hoạt ảnh và lời thoại
- 13 Đạt 19 Vitest và 2 Playwright, tải lại giữ chủ, album gửi từng phần, kiểm tra bố cục 390 và 1280px
- 14 Build production thành công, npm start cổng 3000, /health OK, 20 Vitest và 3 Playwright đạt. Có README, cấu hình Render và tài liệu. Không deploy.

## Bằng chứng nghiệm thu

- Node 24.22.3. npm install, npm run dev (3180), npm run lint, npm run build, npm start (3000). Cả hai môi trường trả JSON ok tại /health. Xem docs/home.png.
- npm test đạt 20/20. tests/game.test.ts kiểm tra xoay sổ 3, 4, 5, 6, 12 người, 336 câu khác nhau và tự chốt cho 9 chế độ. tests/room.test.ts thử Socket.IO thật với 12 người đi đủ 12 lượt, giới hạn phòng, chat, quản lý quyền, nháp, từ chối nộp lặp, riêng tư, chọn từng ô, thêm giờ, phiếu và đồng hạng. Đồng hồ được đẩy nhanh trong kiểm thử luật.
- npm run e2e đạt 3/3 trên Chromium qua bản build, 35,9 giây. tests/game.pw.ts tạo ba phiên riêng, vào bằng mã và liên kết, viết, vẽ, tải lại khôi phục nét và quyền chủ phòng, đoán, mở sổ đồng bộ, phản ứng, bầu, trao giải, tải PNG và chơi lại. Bài thứ hai thử chạm, hoàn tác, làm lại, đổ màu và đổi khung nhìn. Bài thứ ba tải lại lúc quay rồi vào lượt vẽ.
- Xem ảnh phòng chờ có QR và bố cục desktop, điện thoại. Chưa quét QR bằng điện thoại thật. Các ô còn trống cần xác minh đủ mọi tiêu chí con. Xem PROGRESS.md.

## Bổ sung thi đấu đồng đội

- [x] Thể lệ riêng theo số người trong từng đội, chia ngẫu nhiên, tự chọn, kiểm tra chia đều.
- [x] Tam Sao Thất Bản, hai đội bốn người đi đủ chuỗi vẽ → đoán → vẽ → chốt, kiểm tra bằng Playwright.
- [x] Đồng Tâm Hiệp Lực, hai đội ba người xem tranh trực tiếp, đoán riêng, thảo luận, đổi phiếu, công bố và chơi lại bằng Playwright.
- [x] Kiểm tra lệnh sai vai trò, phiếu hòa, hết thời gian, ẩn đáp án, luân phiên người vẽ ba đội và điểm trong tests/teams.test.ts.
- [ ] Thử tải thực tế 8 đội tối đa và đo băng thông khi nhiều người vẽ đồng thời.
