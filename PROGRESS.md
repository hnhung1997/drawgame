# Nhật ký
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

## Điểm bàn giao

Có bản chạy được qua 14 giai đoạn. Bản gốc chỉ có docs/cloud-setup.sh. TASKS.md và nhật ký này được tạo mới từ GAME_SPEC.md. Không đẩy GitHub và không triển khai dịch vụ ngoài.

- Đã sửa chuyển chủ khi tải lại, gửi album theo phần mới, khôi phục nháp đã đồng bộ, giới hạn quyền sửa lớp trong Vẽ tiếp đi và tối ưu bộ đệm Canvas.
- Nội dung dùng tổ hợp 16 tên nhân vật × 8 đuôi biệt danh, 14 nhóm × 4 chủ thể × 6 tình huống, 10 câu chờ × 10 lời nhắn. Độ đa dạng ngữ nghĩa thấp hơn số tổ hợp. Lời thoại, biểu cảm Bút Ngố, hiệu ứng âm thanh, hoạt họa và trang thông tin ở mức cơ bản. Báo cáo nội dung hướng dẫn liên hệ chủ phòng.
- Phát lại theo từng nét hoàn thành, chưa tái hiện thời gian của từng điểm. Tạm dừng tự lật trang không đóng băng nét đang phát. Trong Vẽ tiếp đi, khóa tẩy và đổ màu khi có lớp nền. Lưu nháp sau khi nhấc bút, không lưu phần nét đang kéo. Lưu trữ trong RAM, không phục hồi khi khởi động lại server.
- Chưa kiểm chứng đủ mọi tổ hợp thử thách qua giao diện, chia sẻ gốc trên thiết bị, âm thanh trên Safari, thiết bị thật, tải mạng yếu hoặc tải đồng thời nhiều phòng. Kiểm thử 12 người dùng Socket.IO, không phải 12 trình duyệt. Chưa chạy trên Render theo yêu cầu.
- Ưu tiên phiên sau thử thêm thiết bị thật, kiểm tra lại thao tác và đồng hồ trong từng tổ hợp, hoàn thiện hoạt họa và lời thoại, đo bộ nhớ với nhiều sổ lớn.

## Bổ sung hai thể lệ đồng đội

Thêm bộ điều khiển Match và Squad, chọn đội, từ khóa bí mật, đồng hồ từng đội, chat và bỏ phiếu nội bộ. Giữ các chế độ cũ. Cách chơi và quy tắc điểm nằm trong README.md. Hạn chế gồm từ điển đồng nghĩa nhỏ, chưa đo tải khi cả 8 đội đầy người và chưa thử trên điện thoại vật lý.

Đã kiểm tra npm run build, npm test (24/24), npm run e2e -- --workers=1 (5/5). Playwright dùng 6 và 8 phiên Chromium độc lập cho hai thể lệ mới. Đã kiểm tra phòng chờ 390 px trên máy chủ phát triển.
