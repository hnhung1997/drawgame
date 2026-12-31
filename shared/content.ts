export const themes =
  "Tất cả|Động vật|Học đường|Sinh viên|Công nghệ thông tin|Tình yêu|Gia đình|Đồ ăn|Công sở|Đời thường|Văn hóa Việt Nam|Tình huống vô tri|Viễn tưởng|Nghề nghiệp|Điều bất khả thi".split(
    "|",
  );
const groups = [
  "Mèo mướp,Vịt con,Cá mập,Capybara",
  "Cô giáo,Lớp trưởng,Cục tẩy,Học sinh",
  "Sinh viên năm nhất,Bạn cùng phòng,Thủ khoa,Cậu sinh viên",
  "Lập trình viên,Chuột máy tính,Robot,Máy in",
  "Đôi tình nhân,Chú rể,Cô dâu,Thần tình yêu",
  "Bố,Mẹ,Bà ngoại,Em bé",
  "Bánh mì,Trà sữa,Bánh chưng,Quả chuối",
  "Sếp,Thực tập sinh,Kế toán,Đồng nghiệp",
  "Hàng xóm,Chú bảo vệ,Cô bán hoa,Anh giao hàng",
  "Chú Tễu,Chị Hằng,Chú Cuội,Ông Táo",
  "Cục đá,Cây chổi,Chiếc dép,Cột điện",
  "Người ngoài hành tinh,Phi hành gia,Rồng con,Người máy",
  "Bác sĩ,Đầu bếp,Thợ may,Thợ ảnh",
  "Đám mây,Cầu vồng,Mặt trời,Mặt trăng",
];
export const prompts = groups.flatMap((group, i) =>
  group
    .split(",")
    .flatMap((subject, j) =>
      [
        "tập yoga trên mái nhà",
        "đội nón lá chạy xe ôm",
        "thi hát với chú ếch",
        "ngủ quên trong bát phở",
        "lướt sóng bằng dép tổ ong",
        "ôm mèo dưới mưa",
      ].map((action, k) => ({
        id: i * 24 + j * 6 + k,
        text: subject + " " + action,
        theme: i + 1,
        level: 1 + (k % 4),
        keywords: [subject, action],
      })),
    ),
);
const seen = new Set<number>();
export function suggest(theme = 0) {
  const pool = prompts.filter((p) => !theme || p.theme === theme);
  let a = pool.filter((p) => !seen.has(p.id));
  if (!a.length) {
    seen.clear();
    a = pool;
  }
  const p = a[Math.floor(Math.random() * a.length)];
  seen.add(p.id);
  return p.text;
}
export const rules = [
  "Viết → Vẽ → Đoán",
  "Viết 15s · Vẽ 15s · Đoán 10s",
  "Nét mực biến mất sau 2 giây",
  "Mỗi nét đều rung",
  "Chỉ được nhấc bút một lần",
  "Nhìn câu trong 5 giây",
  "Mỗi bạn thêm một lớp tranh",
  "Vẽ trái thành phải",
  "Luôn quay, tối đa hai hiệu ứng",
];
export const sayings = [
  "Bạn nhanh vậy, có vẽ thật không đó?",
  "Kiệt tác đã được chuyển đến nạn nhân tiếp theo.",
  "Những họa sĩ khác vẫn đang vật lộn.",
  "Đừng lo, chưa chắc họ hiểu bạn vẽ gì.",
  "Một phút mặc niệm cho người sắp nhận bức tranh này.",
  "Bút Ngố đang canh sổ.",
  "Hội đồng nghệ thuật đang tìm kính.",
  "Mực chưa khô mà bạn xong rồi!",
  "Sổ đang đi du lịch.",
  "Có ai thấy cục tẩy của mình không?",
].flatMap((s) =>
  [
    "Hít thở nào!",
    "Uống miếng nước nhé!",
    "Chờ chút xíu!",
    "Thả tim đi!",
    "Duỗi tay thôi!",
    "Đếm đến ba nhé!",
    "Đừng hé lộ nha!",
    "Nghỉ một nhịp!",
    "Cười lên nào!",
    "Thư giãn nhé!",
  ].map((x) => s + " " + x),
);
