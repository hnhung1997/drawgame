# VẼ ĐI ĐỪNG NGẠI 🎨

**Draw Without Shame** · “Bạn nghĩ một đằng, bạn bè vẽ một nẻo!”

> Vẽ càng xấu, chơi càng vui!

## Cách dùng với Codex, Claude Code hoặc OpenCode

Đặt tệp này ở thư mục gốc của dự án. Mở thư mục trong công cụ lập trình rồi sao chép một trong hai lệnh sau.

**Bắt đầu dự án**

```text
Đọc toàn bộ GAME_SPEC.md và dùng làm đặc tả chính thức của dự án.
Kiểm tra thư mục hiện tại, tạo TASKS.md và PROGRESS.md rồi triển khai đủ 14 giai đoạn.
Trực tiếp viết mã, chạy thử, kiểm tra giao diện, kiểm thử multiplayer và sửa lỗi.
Ưu tiên hoàn thành một trận nhiều người từ đầu đến cuối, sau đó hoàn thiện các tính năng nâng cao.
Không dừng sau khi lập kế hoạch. Không tự ý thu hẹp phạm vi. Bắt đầu ngay.
```

**Tiếp tục ở phiên sau**

```text
Đọc GAME_SPEC.md, TASKS.md và PROGRESS.md. Đối chiếu với mã nguồn và kết quả kiểm thử hiện tại.
Tiếp tục từ công việc chưa hoàn thành gần nhất. Giữ lại những phần đang hoạt động ổn định.
Cập nhật tiến độ và tiếp tục đến khi đáp ứng các tiêu chí nghiệm thu.
```

---

## 1. Vai trò và nhiệm vụ

Hãy đảm nhiệm thiết kế sản phẩm, luật chơi, UI/UX, minh họa, phát triển frontend, backend, đồng bộ nhiều người chơi, bảo mật, kiểm thử và vận hành. Trực tiếp tạo game chạy trên trình duyệt bằng tiếng Việt cho nhóm bạn, gia đình, học sinh, sinh viên và đồng nghiệp.

Người mới cần hiểu luật trong 30 giây. Người chơi tham gia bằng mã hoặc liên kết, không cần tài khoản, cài ứng dụng hay biết vẽ. Khoảnh khắc thú vị nhất là lúc cả phòng cùng khám phá câu ban đầu đã biến đổi thế nào. Tạo sản phẩm có thể chơi thật qua Internet và chia sẻ kết quả theo lựa chọn của người chơi.

## 2. Công nghệ và kiến trúc

| Thành phần | Công nghệ |
|---|---|
| Giao diện | React, TypeScript, Vite, Tailwind CSS, Framer Motion, React Router, Zustand |
| Đồ họa | HTML5 Canvas API, SVG nguyên bản, Lucide React |
| Máy chủ | Node.js, Express, TypeScript, Socket.IO và Socket.IO Client |
| Kiểm tra dữ liệu | Zod, Helmet |
| Kiểm thử | Vitest, React Testing Library, Supertest, Socket.IO Client, Playwright |
| Triển khai | GitHub và một Render Web Service hỗ trợ HTTPS, WebSocket |

Dùng bộ nhớ server lưu phòng qua lớp lưu trữ riêng để sau này có thể thêm Redis. LocalStorage chỉ lưu tùy chỉnh không nhạy cảm. Phiên bản đầu chạy không cần cơ sở dữ liệu hay API trả phí.

Tổ chức mã nguồn theo các thư mục sau, điều chỉnh khi cần để phù hợp dự án hiện có.

- `client/public/` chứa avatars, sounds, illustrations, fonts.
- `client/src/` chứa assets, components, pages, layouts, hooks, stores, services, canvas, animations, challenges, utils, styles.
- `server/src/` chứa game, rooms, sockets, challenges, services, middleware, storage, utils.
- `shared/` chứa types, constants, schemas, events dùng chung.
- `tests/` và `docs/` chứa kiểm thử và tài liệu.
- Thư mục gốc có `package.json`, `.env.example`, `.gitignore`, `render.yaml`, `README.md`, `TASKS.md`, `PROGRESS.md`.

## 3. Phong cách giao diện

Kết hợp Playful Cartoon, Hand-drawn Doodle, Scrapbook, Sticker Art, Kawaii Humor và Neo-Brutalism nhẹ. Tạo cảm giác mở một cuốn sổ đầy giấy nhớ, băng keo, nhân vật tinh nghịch và nét bút nguệch ngoạc. Tự thiết kế nhận diện, hình ảnh, logo, nhân vật và bố cục.

| Màu | Mã | Màu | Mã |
|---|---|---|---|
| Vàng | #FFDE59 | Hồng | #FF8FAB |
| Tím | #B8A1FF | Xanh mint | #86E3CE |
| Xanh trời | #89CFF0 | Cam | #FF9F43 |
| Kem giấy | #FFF9ED | Đen mực | #252525 |
| Trắng | #FFFFFF | Đỏ báo lỗi | #FF5252 |

- Dùng Baloo 2 cho tiêu đề, Nunito cho nội dung và chữ viết tay cho ghi chú. Kiểm tra dấu tiếng Việt, tương phản và khả năng đọc.
- Nền ô vuông mờ, viền đen 2–3px, góc bo 16–28px, bóng cứng lệch xuống, nút đàn hồi. Thêm giấy nghiêng nhẹ, sticker, mũi tên, sao, tim, tia sét vẽ tay.
- Hạn chế gradient, kính mờ và bố cục kiểu bảng điều khiển doanh nghiệp. Dùng SVG thay vì phụ thuộc vào emoji.
- Hỗ trợ desktop, laptop, tablet, điện thoại dọc và ngang. Vùng bấm tối thiểu khoảng 44px. Tôn trọng `prefers-reduced-motion`.

## 4. Linh vật Bút Ngố

Vẽ SVG nguyên bản hình bút chì vàng, đầu hơi nghiêng, mắt tròn to, chân ngắn, tay nhỏ, má hồng, tẩy hồng trên đầu. Tạo trạng thái vẫy tay, nhảy, ngủ gật, hoang mang, khóc, cười chảy nước mắt, đổ mồ hôi, hoảng hốt, tự hào, cầm bảng, quay vòng quay và ăn mừng.

Dùng biểu cảm, chuyển động và lời thoại phù hợp ở trang chủ, hướng dẫn, phòng chờ, màn hình tải, mất kết nối, sắp hết giờ, nhận thử thách và trao giải.

## 5. Trang chủ

- Đầu trang có logo chữ hoạt hình nhiều màu, hướng dẫn, âm thanh, cài đặt và toàn màn hình nếu hỗ trợ.
- Trung tâm có logo lớn, Bút Ngố, slogan, chọn avatar, ô biệt danh và nút tạo tên ngẫu nhiên.
- Đặt **TẠO PHÒNG** màu vàng, ô nhập mã và **THAM GIA** màu tím ngay trong khung nhìn đầu tiên trên desktop. Có **CHƠI THỬ** và **HƯỚNG DẪN**.
- Hai bên là các tờ giấy minh họa luân phiên “Con mèo đang tập yoga” → tranh mèo giơ chân → “Con mèo bị chuột rút” → tranh mèo nằm dưới đất → “Con mèo vừa trượt tốt nghiệp”.

## 6. Avatar và biệt danh

Tạo ít nhất 16 avatar SVG nguyên bản gồm mèo béo, vịt ngơ, gà cận thị, ếch suy tư, chó đội nón lá, cá mập răng sún, heo đeo kính, capybara bình thản, thỏ cáu kỉnh, khủng long mít ướt, bánh mì biết đi, trà sữa trân châu, cục tẩy buồn ngủ, bạch tuộc tăng động, quả chuối biết cười và bút chì ngáo ngơ.

Cho chọn ngẫu nhiên hoặc tùy chỉnh nền, mũ, kính, nơ, râu, vương miện, nón lá, tai nghe và biểu cảm. Avatar chớp mắt, lắc lư, nhảy khi sẵn sàng, ngủ khi chờ, run khi gần hết giờ và ăn mừng khi nhận giải.

Tạo ít nhất 100 biệt danh hài hước. Ví dụ “Cá Viên Hay Dỗi”, “Mèo Không Có Tiền”, “Vịt Học Lại”, “Bánh Mì Nội Tâm”, “Giáo Sư Vẽ Bậy”, “Sinh Viên Mất Gốc”, “Họa Sĩ Bất Ổn”, “Capybara Thất Nghiệp”.

## 7. Phòng chơi

Mỗi phòng hỗ trợ 3–12 người. Sinh mã 6 ký tự dễ phân biệt, tránh trùng phòng đang hoạt động. Cho sao chép mã, chia sẻ liên kết và quét QR.

Phòng chờ hiển thị tên phòng, mã, QR, danh sách avatar, biệt danh, vương miện chủ phòng, trạng thái sẵn sàng, chat, emoji, chế độ, bảng cài đặt, công tắc vòng quay và nút bắt đầu. Cập nhật theo thời gian thực. Dùng thông báo như “Một họa sĩ bất ổn vừa xuất hiện!” hoặc “Đủ người rồi, quậy thôi!”.

Chỉ chủ phòng được bắt đầu, cấu hình, chọn bộ thử thách, mời người ra, khóa phòng, chuyển quyền, điều khiển trình chiếu, kết thúc và tạo trận mới. Tự chuyển quyền cho người đủ điều kiện tiếp theo nếu chủ phòng rời đi.

| Tùy chỉnh | Khoảng | Mặc định |
|---|---|---|
| Sức chứa | 3–12 | 12 |
| Viết | 15–120 giây | 30 giây |
| Vẽ | 15–300 giây | 90 giây |
| Đoán | 10–120 giây | 30 giây |
| Số lượt | 3 đến số người tham gia | Số người tham gia |

Cho chọn chủ đề, chế độ, độ khó, tần suất thử thách và bật/tắt gợi ý, bình chọn, vòng quay, chat, phát lại tranh. Người mới có thể bắt đầu ngay với cấu hình mặc định.

## 8. Luật chơi và phân phối sổ

Mỗi người khởi tạo một cuốn sổ. Tất cả thực hiện nhiệm vụ đồng thời.

1. **Viết** trong 30 giây. Nhập tối đa 150 ký tự. Có gợi ý ngẫu nhiên, đổi gợi ý, xóa và hoàn thành.
2. **Vẽ** trong 90 giây. Chỉ xem câu vừa nhận, ẩn tác giả và lịch sử. Quay thử thách trước khi tính giờ nếu được bật.
3. **Đoán** trong 30 giây. Chỉ xem tranh gần nhất và viết câu mô tả.
4. **Vẽ tiếp** dựa trên câu đoán mới. Xen kẽ vẽ và đoán đến hết số lượt.

Xáo trộn danh sách N người đúng một lần. Giữ chỉ số người chơi ổn định từ 0 đến N−1. Tại lượt r bắt đầu từ 0, người i nhận sổ `(i - r + N) mod N`. Tạo N sổ độc lập, tối đa N lượt. Mỗi sổ có đúng một người xử lý mỗi lượt. Mỗi người chỉ gặp một sổ một lần trong chu kỳ. Kiểm tra bằng ví dụ sau.

| Lượt | An | Bình | Chi |
|---|---|---|---|
| 0 · Viết | Sổ An | Sổ Bình | Sổ Chi |
| 1 · Vẽ | Sổ Chi | Sổ An | Sổ Bình |
| 2 · Đoán | Sổ Bình | Sổ Chi | Sổ An |

Server giữ hạn chót, chỉ nhận một bài hợp lệ mỗi người mỗi lượt, tự nộp bản nháp khi hết giờ và chuyển lượt sớm khi tất cả hoàn thành. Client tính đồng hồ từ hạn chót và đồng bộ khi kết nối lại. Chỉ gửi nhiệm vụ hiện tại cho đúng người.

Cho phép kết nối lại sau mất mạng hoặc tải lại trang. Khôi phục đúng nhiệm vụ, thời gian, thử thách và bản nháp. Giữ vị trí của người rời trận. Khi hết hạn, dùng bản nháp hoặc nội dung thay thế phù hợp để tránh treo. Cho phép khán giả vào giữa trận nếu được bật, chỉ xem nội dung đã công bố.

## 9. Công cụ vẽ

- Bút chì, bút lông, dạ quang, tẩy, đổ màu, lấy màu, chọn màu tự do, ít nhất 24 màu nhanh, độ dày, độ trong suốt.
- Undo, Redo, xóa toàn bộ có xác nhận, đường thẳng, hình tròn, hình chữ nhật, phóng to, thu nhỏ, khôi phục góc nhìn, hoàn thành và xuất PNG.
- Canvas logic 4:3, tọa độ thống nhất giữa thiết bị, hỗ trợ DPI cao. Dùng Pointer Events, pointer capture, chuột, bút và ngón tay. Ngăn cuộn khi vẽ. Không mất nét khi đổi kích thước hay xoay màn hình.
- Lưu lịch sử thao tác và thời gian để phát lại đúng nét. Đồng bộ bản nháp theo lô, giới hạn số điểm và kích thước. Không cho nhập chữ trực tiếp ở chế độ thường hay tải ảnh có sẵn thay tranh.
- Desktop đặt nhiệm vụ phía trên, Canvas lớn ở giữa, công cụ bên trái, màu bên phải hoặc dưới. Mobile ưu tiên Canvas, công cụ phía dưới, bảng màu mở rộng, Undo/Redo dễ chạm.
- Hiện tiến trình trận, số người hoàn thành, thanh thời gian, đồng hồ và nút nộp. Còn 10 giây, đồng hồ đỏ, rung nhẹ và Bút Ngố hỏi “Còn cứu được không đó?”.

## 10. Vòng quay nghiệp chướng

**“Vẽ đẹp hay không còn tùy nhân phẩm!”**

Trước lượt vẽ đủ điều kiện, server chọn kết quả. Người chơi bấm **QUAY ĐI!** hoặc hệ thống tự quay nếu không thao tác. Vòng quay tăng tốc rồi giảm dần trong 3–5 giây, dừng chính xác ở kết quả đã chọn. Hiện mô tả và áp dụng hiệu ứng trước khi server bắt đầu đồng hồ vẽ chung. Không trừ thời gian quay vào thời gian vẽ.

Vòng quay hội chợ có ô màu pastel, minh họa SVG, kim đỏ, viền đen, đèn nhấp nháy, Bút Ngố, nút đàn hồi và tiếng tích tắc theo tốc độ. Dùng pháo giấy cho phần thưởng, sấm sét hoạt hình cho thử thách khó.

| ID | Tên | Cơ chế bắt buộc |
|---|---|---|
| 01 | Sâu đo | Uốn nét theo hình sin. Điều chỉnh biên độ theo độ khó, luôn giữ khả năng vẽ. |
| 02 | Tắc kè hoa | Tự đổi màu mỗi 3 giây. Tránh màu gần nền. Hiện màu và đếm ngược. |
| 03 | Kính lúp | Che phần ngoài vùng nhỏ quanh con trỏ. Lưu và chuyển toàn bộ tranh. |
| 04 | Say xỉn | Nghiêng Canvas chậm 2–5 độ. Chuyển đổi đúng tọa độ con trỏ. Cung cấp phương án tĩnh khi giảm chuyển động. |
| 05 | Hết mực | Giới hạn tổng chiều dài nét theo tọa độ logic. Hiện thanh mực, khóa khi hết. Undo hoàn mực, Redo trừ lại. Các công cụ khác cũng phải tuân hạn mức. |
| 06 | Thế giới song song | Nhân đôi nét qua trục dọc giữa Canvas với các công cụ tương thích. Undo/Redo cả cặp cùng lúc. |
| 07 | Trời thương | Cộng 15 giây cho riêng người nhận, hiện +15. Chuyển lượt khi mọi người đã nộp hoặc hết hạn riêng. |
| 08 | Người tử tế | Vẽ bình thường, không bị thử thách. |
| 09 | Tay run | Thêm rung nhẹ ngẫu nhiên và lưu nét thực tế. |
| 10 | Mất trí nhớ | Ẩn câu sau 5 giây, giữ hạn hiển thị khi tải lại trang. |
| 11 | Một màu thôi | Chỉ dùng một màu ngẫu nhiên đủ tương phản. |
| 12 | Bút khổng lồ | Nâng độ dày tối thiểu của bút. |
| 13 | Không được hối hận | Khóa Undo, Redo, tẩy và xóa tranh, kể cả phím tắt. |
| 14 | Bút tàng hình | Ẩn nét sau 2 giây với người vẽ, lưu đầy đủ để công bố và chuyển lượt. |
| 15 | Đảo ngược cuộc đời | Đảo tọa độ ngang của bút. |
| 16 | Con cưng vũ trụ | Chọn cộng thời gian, miễn thử thách hoặc thêm gợi ý theo chủ đề. |

Lời thoại tương ứng với tám ô đầu tiên, theo thứ tự:

1. “Bút của bạn vừa tiến hóa thành một con sâu!”
2. “Bạn không chọn màu, màu chọn bạn!”
3. “Tầm nhìn hạn chế, trí tưởng tượng vô hạn!”
4. “Trái Đất đang quay hay bàn tay bạn đang run?”
5. “Nhà tài trợ đã cắt ngân sách mỹ thuật!”
6. “Một tay vẽ, hai thế giới cùng chịu trận!”
7. “Nhân phẩm hôm nay hơi cao đó nha!”
8. “Chúc mừng! Hôm nay bạn được làm người bình thường.”

Cho chủ phòng chọn tắt, 25%, 50%, 75% hoặc mọi lượt vẽ. Bốn mức độ gồm Nhẹ nhàng, Bình thường, Hỗn loạn và Hủy diệt tình bạn. Cho bật/tắt từng ô, chọn hiệu ứng riêng mỗi người, chung cả phòng, chỉ bất lợi, chỉ thưởng hoặc hoàn toàn ngẫu nhiên.

Lập ma trận tương thích giữa chế độ và hiệu ứng. Loại bỏ tổ hợp trùng, mâu thuẫn hoặc khiến nhiệm vụ bất khả thi. Tránh lặp thử thách liên tiếp nếu còn lựa chọn. Nếu không còn lựa chọn hợp lệ, cho vẽ bình thường. Lưu kết quả vào từng tranh để khôi phục khi kết nối lại và tiết lộ lúc công bố.

## 11. Chín chế độ chơi

Tạo thẻ chọn chế độ có tên, minh họa, mô tả, độ khó, thời lượng đề xuất, số người phù hợp và thử thách tương thích.

| # | Chế độ | Luật |
|---|---|---|
| 1 | Cổ điển | Mặc định viết → vẽ → đoán → vẽ → đoán. |
| 2 | Tốc độ bàn thờ | Viết 15 giây, vẽ 15 giây, đoán 10 giây. Đếm ngược kịch tính. |
| 3 | Vẽ trong bóng tối | Ẩn nét sau 2 giây, lưu đầy đủ cho người sau. Undo/Redo không làm lộ toàn bộ tranh. |
| 4 | Tay run | Rung theo độ khó. Lưu đúng nét đã biến đổi. |
| 5 | Một nét ăn cả | Cảnh báo trước khi vẽ. Chỉ một nét liên tục, khóa công cụ không phù hợp. Phân biệt nhấc bút và thiết bị ngắt ngoài ý muốn. |
| 6 | Trí nhớ cá vàng | Chỉ xem câu trong 5 giây. Tải lại trang không cấp thêm thời gian xem. |
| 7 | Vẽ tiếp đi | Dùng luồng riêng. Người đầu khởi tạo tranh, người sau thêm chi tiết trên lớp riêng. Chỉ sửa lớp của mình. Phát lại quá trình tạo tranh tập thể. |
| 8 | Đảo ngược | Đảo ngang tọa độ bút trên chuột và cảm ứng. |
| 9 | Hỗn loạn toàn tập | “Tình bạn kết thúc từ đây!” Quay mỗi lượt vẽ, tăng dần độ khó, tối đa hai hiệu ứng tương thích, có cơ hội nhận thưởng. Tránh lặp tổ hợp liên tiếp. |

## 12. Màn hình chờ giữa lượt

Hiện Bút Ngố nghỉ ngơi, avatar, số người đã nộp, thời gian còn lại, chuyển động nhẹ và nút cảm xúc. Không tiết lộ bài người khác. Luân phiên các câu sau và bổ sung lời thoại cùng phong cách.

- “Bạn nhanh vậy, có vẽ thật không đó?”
- “Kiệt tác đã được chuyển đến nạn nhân tiếp theo.”
- “Những họa sĩ khác vẫn đang vật lộn.”
- “Đừng lo, chưa chắc họ hiểu bạn vẽ gì.”
- “Một phút mặc niệm cho người sắp nhận bức tranh này.”

## 13. Công bố kết quả

Tạo album lật từng trang. Cả phòng xem đồng bộ theo trạng thái server. Chủ phòng điều khiển chuyển tiếp, quay lại, tạm dừng, tiếp tục, xem lại, tự động trình chiếu và tốc độ phát nét 1x, 2x, 4x. Hiện tên, avatar, tác phẩm, thời gian và thử thách ở mỗi bước.

Ví dụ diễn biến một sổ:

1. Nhung viết “Con mèo đang bảo vệ khóa luận.”
2. Phong vẽ với thử thách Kính lúp. Phát lại nét vẽ.
3. Cường đoán “Con mèo đang bị giáo viên mắng.”
4. Khiêm vẽ với Thế giới song song.
5. Lợi đoán “Hai con hổ bị đuổi học.”
6. Anh vẽ tranh cuối cùng.

Cuối mỗi sổ đặt câu ban đầu cạnh kết quả cuối, kể cả khi kết thúc bằng tranh. Hiển thị hành trình đầy đủ, xem lại từng bước và tải PNG dài.

Cho thả trực tiếp 😂 Cười xỉu, 😭 Bất lực, 💀 Hết cứu, 🤡 Quá hề, ❤️ Tuyệt vời, 🤯 Không thể tin nổi, 🔥 Đỉnh của chóp, 💩 Thảm họa nghệ thuật, 🫡 Tôn trọng, 🏆 Xứng đáng vào bảo tàng. Emoji bay nhẹ, không che tranh lâu. Giới hạn tần suất và số hiệu ứng đồng thời, tổng hợp số lượt.

## 14. Bình chọn và trao giải

| Danh hiệu | Cách xác định |
|---|---|
| Họa sĩ quốc dân | Bình chọn tranh đẹp nhất |
| Picasso hệ lỗi | Bình chọn tranh hài hước nhất |
| Thánh suy diễn | Bình chọn câu đoán bất ngờ nhất |
| Người phá hủy cốt truyện | Bình chọn bước làm nội dung lệch xa nhất |
| Cây hài của phòng | Nhận nhiều phản ứng cười nhất |
| Nhà tiên tri | Bình chọn câu đoán chính xác nhất |
| Rùa nghệ thuật | Thường hoàn thành sát giờ nhất theo dữ liệu lượt |
| Huyền thoại nguệch ngoạc | Bình chọn người được yêu thích nhất |
| Con cưng của vũ trụ | Nhận nhiều phần thưởng vòng quay nhất |
| Nghiệp quật không trượt | Nhận nhiều thử thách bất lợi nhất |
| Vượt lên số phận | Bình chọn tranh ấn tượng nhất khi gặp thử thách khó |

Server xác thực một phiếu mỗi người mỗi hạng mục. Cấm tự bầu, cho bỏ qua, ẩn kết quả tới khi đóng phiếu. Hỗ trợ đồng hạng, chỉ trao giải có dữ liệu phù hợp. Tách kết quả tự động khỏi hạng mục bình chọn.

Bút Ngố làm MC. Dùng bục vinh danh, avatar nhảy múa, huy chương, ánh sáng, pháo giấy, âm thanh và tác phẩm đạt giải. Có nút chụp kỷ niệm, chơi lại cùng phòng, về phòng chờ và về trang chủ.

## 15. Album kỷ niệm và chia sẻ

Xem lại sổ, tranh riêng lẻ và quá trình vẽ. Cho tải PNG một tranh, một sổ dài, tổng kết trận hoặc danh hiệu cá nhân. Bố trí logo, tên, avatar, câu, tranh, thử thách, cảm xúc và giải thưởng phù hợp từng ảnh. Hỗ trợ Web Share API và sao chép ảnh nếu trình duyệt cho phép. Chỉ chia sẻ khi người chơi chủ động chọn. Giữ album phòng riêng tư trong phạm vi phòng.

## 16. Chơi thử một mình

Tạo chế độ luyện tập độc lập. Cho dùng mọi công cụ, chọn câu ngẫu nhiên, bật/tắt giờ, chọn từng thử thách hoặc quay thử, thử các chế độ phù hợp và tải tranh. Không cần người khác kết nối. Không giả lập khả năng AI hiểu tranh.

## 17. Nội dung tiếng Việt

Tạo tối thiểu 300 câu gợi ý khác nhau, mỗi câu có ID, nội dung, chủ đề, độ khó, từ khóa. Chia theo động vật, học đường, sinh viên, công nghệ thông tin, tình yêu, gia đình, đồ ăn, công sở, đời thường, văn hóa Việt Nam, tình huống vô tri, viễn tưởng, nghề nghiệp và điều bất khả thi. Hạn chế lặp trong trận.

Tham khảo “Gà livestream bán trứng”, “Vịt đội nón lá chạy xe ôm”, “Sinh viên chạy deadline lúc 3 giờ sáng”, “Mèo sửa lỗi JavaScript”, “Cá đi mua áo mưa”, “Bánh mì tập thể hình”, “Capybara thi cuối kỳ”, “Heo ăn kiêng”, “Máy tính khóc vì bị mở 99 tab”, “Kiến gánh cả nhóm làm đồ án”, “Lập trình viên cầu nguyện trước khi deploy”, “Bò uống trà sữa”, “Chó thuyết trình PowerPoint”, “Người ngoài hành tinh ăn bún đậu mắm tôm”, “Cục tẩy cố xóa quá khứ”.

Tạo ít nhất 100 câu thoại Bút Ngố theo ngữ cảnh. Dùng tiếng Việt tự nhiên, vui vẻ và tôn trọng người chơi.

## 18. Âm thanh và chuyển động

Dùng nhạc nền vui nhộn nguyên bản và hiệu ứng tự tạo hoặc có giấy phép phù hợp. Ghi nguồn và giấy phép khi cần. Chuẩn bị tiếng bút, tẩy, nút bấm, vào phòng, sẵn sàng, đếm ngược, vòng quay, thử thách, phần thưởng, lật giấy, cảm xúc, trao giải và pháo giấy.

Bắt đầu âm thanh sau tương tác đầu tiên. Tách bật/tắt, âm lượng nhạc và hiệu ứng. Lưu tùy chỉnh cá nhân. Tạo logo nhún, sticker chuyển động, avatar chớp mắt, nút đàn hồi, lật trang, giấy bay, pháo giấy, cảm xúc bay, đồng hồ, vòng quay quán tính, mở từng tác phẩm và phong bì trao giải. Tối ưu trên điện thoại.

## 19. Trạng thái trận đấu

Dùng máy trạng thái do server điều khiển. Luồng chính đi từ LOBBY → STARTING → WRITING. Sau mỗi nhiệm vụ, ROUND_TRANSITION quyết định nhiệm vụ tiếp là DRAWING hoặc GUESSING. Chỉ đi qua SPINNING trước DRAWING khi cần. Kết thúc bằng REVEALING → VOTING nếu bật → AWARDS → FINISHED. Vẽ tiếp đi có luồng riêng.

Mỗi trạng thái quy định điều kiện vào, sự kiện hợp lệ, dữ liệu gửi từng người, hạn chót, điều kiện ra, xử lý rời phòng và kết nối lại. Server quyết định chuyển lượt, thời gian, kết quả quay, quyền, danh hiệu, phiếu và quyền xem bài.

Tách RoomManager, GameEngine, RoundManager, ChainManager, TimerManager, ChallengeManager, DrawingManager, RevealManager, VotingManager, ReconnectionManager và AwardManager theo trách nhiệm.

## 20. Socket.IO

Khai báo kiểu TypeScript dùng chung, schema, hướng truyền, quyền, phản hồi thành công/thất bại, xử lý lỗi và giới hạn tần suất từng sự kiện. Chống gửi trùng khi kết nối lại.

| Nhóm | Sự kiện đề xuất |
|---|---|
| Phòng | room:create, room:join, room:leave, room:update, room:settings, room:kick, room:transferHost, room:reconnect |
| Người chơi | player:ready, player:update, player:disconnected, player:reconnected |
| Trận | game:start, game:state, game:roundStart, game:assignment, game:submit, game:progress, game:roundEnd, game:finish, game:restart |
| Vẽ | drawing:draft, drawing:sync, drawing:submit |
| Thử thách | challenge:spin, challenge:result, challenge:start, challenge:end |
| Trình chiếu | reveal:start, reveal:next, reveal:previous, reveal:pause, reveal:resume, reveal:reaction |
| Bình chọn | voting:start, voting:submit, voting:end, awards:result |
| Chat | chat:message, chat:reaction |

## 21. Bảo mật và quyền riêng tư

- Server kiểm tra đầu vào, thành viên phòng, quyền chủ phòng và trạng thái hợp lệ. Hiển thị tên, chat, câu dưới dạng văn bản an toàn. Không dùng eval hay render HTML do người chơi cung cấp.
- Giới hạn kích thước tranh, dữ liệu Socket.IO và tần suất sự kiện. Cấu hình CORS theo môi trường, Content Security Policy và HTTPS production.
- Bảo vệ thông tin kết nối lại. Không đưa bí mật vào frontend, Git hoặc log. Không thu thập mật khẩu, thông tin tài chính. Không dùng script không rõ nguồn, chuyển hướng ngoài ý muốn, tải tệp tự động hay giả lập trang đăng nhập bên khác.
- Dọn phòng không hoạt động, giới hạn thời gian lưu tranh, bảo vệ dữ liệu phòng riêng tư. Không né cảnh báo trình duyệt.
- Tạo trang giới thiệu, hướng dẫn, quyền riêng tư, điều khoản sử dụng và báo cáo nội dung không phù hợp.

## 22. Hiệu năng

Tải trang khi cần, tối ưu SVG và số lần React render. Dùng requestAnimationFrame, gom nét theo lô thay vì truyền từng pixel. Dọn timer, listener, object URL. Giới hạn bộ nhớ Undo/Redo và hiệu ứng đồng thời. Chỉ gửi dữ liệu cần thiết. Có trạng thái tải, lỗi, mạng chậm, kết nối lại và thông báo khi server khởi động chậm.

## 23. Kiểm thử

Viết kiểm thử đơn vị, tích hợp và xuyên suốt. Dùng các browser context độc lập trong Playwright nếu môi trường hỗ trợ. Chạy ít nhất một trận từ tạo phòng đến trao giải và chơi lại.

| Nhóm | Trường hợp cần kiểm tra |
|---|---|
| Phòng | Tạo, vào bằng mã/link, mã sai, đầy, trùng tên, chủ rời, chuyển quyền, mất mạng, tải lại, kết nối lại |
| Luật | 3, 4, 5, 6 và 12 người, phân phối đúng, mỗi lượt đủ sổ, không lặp, không nộp trùng, hết giờ, tự nộp, hoàn thành sớm, không lộ bài, rời giữa trận, chơi lại |
| Canvas | Chuột, cảm ứng, Undo/Redo, tẩy, đổ màu, đổi kích thước, xoay màn hình, bản nháp, phát lại, xuất PNG |
| Vòng quay | Khớp server, tự quay, đủ 16 ô, tránh lặp, cộng giờ, hạn mực, đối xứng, ẩn nét, tương thích chế độ, tải lại không đổi hiệu ứng |
| Kết quả | Đồng bộ trình chiếu và phát lại, cảm xúc, chuyển trang, cấm tự bầu và bầu trùng, đồng hạng, xuất album |

## 24. Triển khai Render

Express phục vụ frontend đã build. Dùng chung HTTP server với Socket.IO, đọc `process.env.PORT`, hỗ trợ development và production. Tạo endpoint `/health`, route dự phòng React Router, cấu hình build, start, render.yaml, .env.example và .gitignore.

Từ thư mục gốc phải chạy được từng lệnh sau theo mục đích tương ứng.

| Lệnh | Mục đích |
|---|---|
| `npm install` | Cài phụ thuộc |
| `npm run dev` | Chạy phát triển |
| `npm test` | Kiểm thử |
| `npm run build` | Tạo bản production |
| `npm start` | Chạy bản đã build |

Hướng dẫn kết nối GitHub với Render, xem log, xử lý WebSocket, xác minh Google Search Console. Nêu rõ phòng trong bộ nhớ có thể mất khi server khởi động lại hoặc triển khai lại. Chỉ dùng một instance khi chưa có lưu trữ và đồng bộ chung. Không tự triển khai ra dịch vụ ngoài khi chưa được cho phép.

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

## 26. Nguyên tắc thực hiện

- Đọc mã hiện có trước khi sửa. Bảo toàn phần không liên quan. Trực tiếp tạo và sửa tệp, hoàn thành luồng chơi thật trước hiệu ứng nâng cao.
- Không dừng sau kế hoạch, không dùng multiplayer giả, nút rỗng, hình giữ chỗ ở bản cuối hoặc TODO cho chức năng cốt lõi. Giữ đủ phạm vi.
- Sau mỗi giai đoạn kiểm tra mã, chạy build và test liên quan, sửa lỗi, cập nhật TASKS.md và PROGRESS.md rồi tiếp tục. Tự xử lý lỗi phụ thuộc bằng phiên bản tương thích. Không hỏi xác nhận từng thao tác lập trình thông thường.
- Ghi lại điểm dừng, lệnh đã chạy, kết quả, phần chưa kiểm chứng và việc tiếp theo trước khi hết phiên. Không tuyên bố thành công nếu chưa kiểm tra.
- Ưu tiên mô-đun rõ trách nhiệm, ít lặp và dễ bảo trì. Không dùng bí mật thật. Giữ minh họa đồng nhất. Mở ứng dụng kiểm tra trực quan khi có trình duyệt, chỉnh sửa và báo cáo giới hạn thực tế.

## 27. Danh sách nghiệm thu

Chỉ đánh dấu khi đã kiểm chứng. Ghi bằng chứng tương ứng vào TASKS.md.

- [ ] Cài đặt, dev, build, start và test từ thư mục gốc.
- [ ] Giao diện hoàn chỉnh, nhận diện riêng, desktop và mobile.
- [ ] Bút Ngố, ít nhất 16 avatar, 300 câu gợi ý, 100 biệt danh và 100 câu thoại.
- [ ] Phòng thật 3–12 người, mã, liên kết, QR và chat thời gian thực.
- [ ] Canvas đầy đủ công cụ, sử dụng được chuột và cảm ứng.
- [ ] Sổ luân chuyển đúng, giới hạn quyền xem, tự nộp và chuyển lượt sớm.
- [ ] Vòng quay hoạt động với đủ 16 thử thách và phần thưởng.
- [ ] Đủ 9 chế độ chơi và khu luyện tập một mình.
- [ ] Phát lại tranh, công bố đồng bộ và cảm xúc trực tiếp.
- [ ] Bình chọn, trao giải, album, xuất PNG và chia sẻ.
- [ ] Chơi lại và phục hồi sau mất kết nối.
- [ ] Âm thanh, hoạt ảnh và tùy chỉnh cá nhân.
- [ ] Kiểm thử tự động, báo cáo thực tế và một trận xuyên suốt.
- [ ] Cấu hình Render, hướng dẫn sử dụng, tài liệu kỹ thuật và giới hạn vận hành.

## 28. Bàn giao

Báo cáo tổng quan, cấu trúc thư mục, tính năng đã làm, phần còn thiếu, kết quả build và kiểm thử thực tế. Viết hướng dẫn Windows PowerShell, chơi trên nhiều thiết bị, chạy kiểm thử, đưa mã lên GitHub và triển khai Render. Nêu giới hạn kỹ thuật và đề xuất nâng cấp.

Bắt đầu từ giai đoạn 1 và tiếp tục đến khi hoàn thành. Ưu tiên một trò chơi đẹp, vui nhộn, chơi được thật và khiến cả nhóm bật cười dù chẳng ai biết vẽ.
