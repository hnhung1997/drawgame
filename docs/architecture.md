# Kiến trúc
React → Socket.IO → Express cùng cổng. Máy chủ giữ Map theo mã, phiên theo khóa ngẫu nhiên riêng mỗi tab. Mỗi lệnh có phản hồi lỗi, bản chụp cá nhân chỉ gửi trang trước và nháp hiện tại. Sổ theo (i-r+N)%N. Đồng hồ máy chủ tự chốt bài. Trình chiếu chỉ mở dần trang đã công bố, phiếu riêng tới lúc đóng.

## Mã nguồn

- `shared/game.ts` định nghĩa Profile, View, Page, Stroke, giới hạn Zod, công thức phân phối, tương thích và giải thưởng. `shared/content.ts` tạo câu từ 14 nhóm, 4 chủ thể mỗi nhóm và 6 tình huống. Tránh trùng gợi ý trên từng máy cho tới khi hết nhóm.
- `server/src/index.ts` khởi tạo Express, Helmet, Socket.IO và đường dẫn dự phòng. Vite chạy dưới dạng middleware trong development.
- `server/src/rooms.ts` chứa RoomStore, kết nối và Room. Room điều phối vòng đời bằng các hàm begin, next, roll, clock, finish, closeRound, advance, award, tick và sync. Khi thay Map bằng Redis cần lưu cả hạn chót và thực hiện chốt lượt nguyên tử. Không lưu Socket trực tiếp vào Redis.
- `client/src/net.ts` đưa bản chụp vào Zustand. React nạp Lobby, Solo, Play theo nhu cầu. Draw xử lý hệ tọa độ logic 800×600 trên bộ đệm 1600×1200. Album dùng lại bộ vẽ cho PNG.

## Giao thức

Client gửi `action(tên, dữ liệu, ack)`. Ack không đối số nếu thành công, lỗi là chuỗi tiếng Việt. Giới hạn 24 yêu cầu mỗi giây trên kết nối, cách 450 ms cho chat và cảm xúc. Socket.IO giới hạn 250.000 byte. Mỗi bản nháp có tối đa 300 nét, 2.000 điểm mỗi nét và 175.000 ký tự JSON. Bản nháp được gửi sau 180 ms không thay đổi. Thao tác chưa gửi khi ngắt mạng có thể mất.

| Lệnh | Điều kiện |
|---|---|
| create, join, resume | Chưa tham gia. Máy chủ cấp key riêng qua socket, trình duyệt giữ trong sessionStorage |
| leave, ready, chat | Thành viên. Sẵn sàng và chat ở phòng chờ |
| config, host, kick, start, reset | Chủ phòng. Cấu hình ở phòng chờ |
| draft, submit | Người trong lượt, đúng turn, trước hạn, chưa nộp |
| gift | Người có ô 16 trong SPINNING |
| back, next, again, auto, speed | Chủ phòng trong REVEALING |
| react | Thành viên sau khi bắt đầu |
| vote | Người chơi, mỗi giải một phiếu, không tự bầu |
| close, finish | Chủ phòng chốt phiếu hoặc kết thúc trao giải |

Server gửi view cho từng socket, album theo phần mới được mở, pop cho cảm xúc và exit để xóa phiên. Khi kết nối lại, server gửi lại các trang đã mở. Hồ sơ công khai loại bỏ key, socket, thời hạn riêng và bản nháp của người khác.

## Vòng đời

LOBBY → STARTING → WRITING, xen kẽ DRAWING và GUESSING qua ROUND_TRANSITION. Vẽ tiếp đi bắt đầu bằng DRAWING và chỉ dùng lượt vẽ. SPINNING kéo dài 7 giây gồm thời gian chờ, quay và chọn thưởng. Đồng hồ vẽ bắt đầu sau đó. Tick 200 ms tự chốt nháp hoặc bài thay thế. REVEALING → VOTING nếu bật → AWARDS → FINISHED. Chủ phòng có thể đặt lại hoặc chơi tiếp. Lượt xem không tự động chia sẻ ra ngoài.

## Trận đồng đội

Room lưu lựa chọn đội theo mã người chơi và tạo Match trong server/src/teams.ts. Mỗi Squad có thứ tự, hạn chót, mã lượt và dữ liệu riêng. Máy chủ xử lý seat, shuffle, start, team, teamNext và reset qua action. Mỗi hành động team có token của bước hiện tại. Máy chủ lấy danh tính từ socket, kiểm tra vai trò và hạn trước khi nhận save, submit, vote hoặc talk. Mỗi lần đổi phiếu ghi đè lựa chọn cũ. Match.view chỉ chiếu dữ liệu người chơi được phép nhận. Bản vẽ đang làm được gửi cho đồng đội chế độ đồng thuận, còn nháp câu đoán chỉ trả về cho tác giả. Kết quả mọi đội chỉ xuất hiện khi tất cả ở trạng thái locked. Chơi tiếp giữ tổng điểm, chơi lại tạo Match mới.
