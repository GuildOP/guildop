# Mô-đun

Mô-đun là một tính năng của bot. Bạn bật hoặc tắt mô-đun trong **Bảng điều khiển, Mô-đun**, và mỗi mô-đun có biểu mẫu cài đặt riêng.

## Có sẵn

- **Nhật ký.** Nhật ký máy chủ đầy đủ trong bảy kênh, tạo bằng một lần nhấn. Mỗi mục trong nhật ký kiểm tra của Discord được đăng vào đúng kênh, và những gì nhật ký đó không ghi cũng được đăng. Xem "Nhật ký" bên dưới.
- **Chào mừng và tạm biệt.** Một tin nhắn trong kênh khi có người vào hoặc rời đi, dạng văn bản hoặc thẻ, kèm tin nhắn riêng tùy chọn cho thành viên mới. Các phần giữ chỗ như tên thành viên và tên máy chủ được giải thích trong biểu mẫu.
- **Vai trò tự động.** Trao vai trò cho thành viên mới và vai trò khác cho bot mới.
- **Cấp độ.** Thành viên nhận XP khi trò chuyện, với XP tối thiểu và tối đa mỗi tin nhắn, thời gian chờ, thông báo lên cấp, vai trò thưởng và kênh không tính XP. Cấp độ hiện trong hồ sơ và bảng xếp hạng.
- **Kiểm duyệt.** Cảnh cáo, hạn chế, đuổi, cấm tạm thời hoặc vĩnh viễn, dọn tin nhắn, khóa và làm chậm kênh. Lịch sử vụ việc, kênh nhật ký và hình phạt tự động sau một số lần cảnh cáo.
- **Lệnh hằng ngày.** `/help`, `/settings`, `/userinfo`, `/serverinfo`, `/avatar`, `/afk`, `/report` và `/say`. Lệnh nào cũng tắt được. Chọn kênh nhận báo cáo.
- **Quyền riêng tư.** Thêm `/privacy`: thành viên đọc chính sách, tải dữ liệu của mình và xóa chúng. Mặc định đang bật. Xem [Quyền riêng tư và Luật 25](/docs/privacy).
- **Trình soạn embed.** Thêm `/embed` và một thao tác nhấp chuột phải. Xem [bảng điều khiển](/docs/admin).

## Nhật ký

Mở **Bảng điều khiển, Mô-đun, Nhật ký** và nhấn **Tạo danh mục và các kênh**. GuildOP tạo danh mục riêng tư `📋┆LOGS` với bảy kênh, chỉ đội ngũ thấy được (vai trò có quyền Quản lý máy chủ, Kiểm duyệt thành viên hoặc Quản trị viên) và chỉ đọc, rồi bật mô-đun. Chạy lại sẽ dùng những gì đã có.

| Kênh | Nội dung ở đó |
| --- | --- |
| `💬┆message-logs` | Tin nhắn bị xóa và được sửa kèm nội dung, xóa hàng loạt, tin ghim, tin nhắn do người kiểm duyệt gỡ |
| `👥┆member-logs` | Người vào và rời đi, biệt danh, vai trò được trao hoặc gỡ, bot được thêm |
| `🔨┆mod-logs` | Cấm, bỏ cấm, đuổi, hạn chế, dọn thành viên không hoạt động, quy tắc và lượt chặn của AutoMod |
| `🎙┆voice-logs` | Vào, rời và chuyển kênh, tắt tiếng, tắt nghe, phát trực tiếp và camera |
| `📁┆channel-logs` | Kênh, chủ đề, quyền của kênh, sân khấu |
| `🎭┆role-logs` | Vai trò được tạo, sửa và xóa, kèm các thay đổi |
| `⚙┆server-logs` | Cài đặt máy chủ, lời mời, webhook, emoji, nhãn dán, sự kiện, tích hợp và mọi mục khác trong nhật ký kiểm tra |

Mọi mục trong nhật ký kiểm tra đều được đăng, không mất gì cả: hành động không có kênh riêng sẽ vào `server-logs`. Mỗi mục cho biết ai làm, với ai, vì sao và điều gì đã thay đổi. Bạn có thể gửi bất kỳ loại nhật ký nào tới một kênh có sẵn, bỏ qua một số kênh và bỏ qua bot.

Bot cần quyền **Xem nhật ký kiểm tra**, và **Quản lý kênh** để thiết lập bằng một lần nhấn. Nội dung tin nhắn chỉ có với tin gửi khi bot đang chạy, và khi có `MESSAGE_CONTENT=1` (xem [Cài đặt](/docs/config)).

## Cửa hàng mô-đun

Mở **Bảng điều khiển, Cửa hàng mô-đun**. Danh mục lấy từ kho công khai [guildop-modules](https://github.com/GuildOP/guildop-modules) và có 45 mô-đun:

### An toàn

| Mô-đun | Tác dụng |
| --- | --- |
| Chống nuke | Chặn một tài khoản quản trị đột nhiên xóa kênh hay vai trò, hoặc cấm người liên tục. |
| Chống raid | Phát hiện các đợt người vào ồ ạt, tài khoản đáng ngờ và nhắc tên hàng loạt. Tạm dừng lời mời, cấm cả đợt bằng một cú nhấp và có thể khóa máy chủ. |
| Kháng nghị lệnh cấm | Người bị cấm kháng nghị từ tin nhắn riêng hoặc bảng, đội ngũ bỏ phiếu, và lệnh cấm được gỡ khi đủ người đồng ý hoặc hết giờ. |
| AutoMod | Xóa tin nhắn có từ bị chặn, lời mời, liên kết, quá nhiều lượt nhắc, chữ hoa hoặc emoji, lặp lại hoặc spam, và có thể hạn chế thành viên. |
| AutoMod của Discord | Thiết lập AutoMod của chính Discord: tin nhắn xấu bị chặn trước khi ai đó thấy, kể cả khi bot tắt. |
| Bẫy bot | Một kênh bẫy: bot spam và tài khoản bị đánh cắp viết vào đó sẽ bị loại ngay. |
| Nhật ký | Ghi lại tin nhắn, thành viên, vai trò, kênh, lệnh cấm, thoại và chủ đề vào một kênh. |
| Sao lưu vai trò | Lưu mọi vai trò và ai đang có chúng mỗi ngày, rồi khôi phục sau sự cố hoặc tấn công. |
| Thao tác vai trò | Cho người được chọn trong đội ngũ trao hoặc gỡ những vai trò nhất định, không cần quyền Quản lý vai trò. |
| Xác minh | Người mới chỉ thấy một kênh đến khi xác minh, bằng một cú nhấp, một phép cộng nhỏ hoặc một mã. Thiết lập trọn bộ bằng một cú nhấp, tuổi tài khoản tối thiểu, nhật ký và tùy chọn loại người không bao giờ xác minh. |
| Bộ lọc từ | Xóa tin nhắn có từ bị cấm. Nhận ra dấu, l33t và ký tự ẩn. |

### Cộng đồng

| Mô-đun | Tác dụng |
| --- | --- |
| Báo cáo hoạt động | Đếm tin nhắn và thời gian thoại, rồi đăng bảng xếp hạng mỗi ngày. Nội dung tin nhắn không được lưu. |
| Sinh nhật | Sinh nhật với bảng cho thành viên, thẻ thông báo, vai trò sinh nhật trong ngày và danh sách sắp tới. |
| Thú nhận | Tin nhắn ẩn danh với nút trả lời ẩn danh. Bạn chọn liệu đội ngũ có thấy ai đã viết hay không. |
| Sự kiện | Tạo sự kiện Discord thật, một lần hoặc mỗi tuần, thông báo và nhắc mọi người trước khi bắt đầu. |
| Tặng quà | Tặng quà từ bảng điều khiển: thẻ trực tiếp, lượt tham gia thêm, yêu cầu vai trò, tự động rút thăm và rút lại. |
| Theo dõi lời mời | Cho biết ai mời ai, xếp hạng người mời, trao vai trò theo số lời mời và tạo lời mời kèm vai trò. |
| Thông báo Kick | Thông báo khi streamer Kick lên sóng, giữ thẻ luôn mới, rồi đóng thẻ lại. |
| Bình chọn | Bình chọn bằng /poll hoặc từ bảng điều khiển: kết quả trực tiếp trên thẻ, hoặc bình chọn của chính Discord. Nhiều lựa chọn, ẩn kết quả, tự đóng. |
| Bảng sao | Tin nhắn có đủ phản ứng ⭐ được đăng trong kênh bảng sao. |
| Góp ý | Đề xuất với nút biểu mẫu, phiếu trực tiếp, nút xét duyệt cho đội ngũ, chủ đề và kênh kết quả. |
| Thoại tạm thời | Vào một kênh và nhận kênh riêng của bạn. Nút đổi tên, giới hạn, khóa. Biến mất khi trống. |
| Thông báo Twitch | Thông báo khi streamer Twitch lên sóng, giữ thẻ luôn mới, rồi đóng thẻ lại. |

### Hỗ trợ

| Mô-đun | Tác dụng |
| --- | --- |
| Biểu mẫu | Đơn đăng ký và biểu mẫu: văn bản, lựa chọn, menu, ô đánh dấu, thành viên và tệp. Đội ngũ chấp nhận hoặc từ chối bằng nút, vai trò theo sau. |
| Ticket | Ticket trong kênh riêng tư hoặc chủ đề: các loại có câu hỏi riêng, nhận xử lý, mức ưu tiên, trả lời và bản ghi trên trang web, khôi phục và tự đóng. |
| Hỗ trợ qua thoại | Phòng chờ gọi đội ngũ, họ đưa người đó vào một phòng hỗ trợ trống bằng một nút. |

### Dụng cụ

| Mô-đun | Tác dụng |
| --- | --- |
| Từ kích hoạt | Bot trả lời hoặc trao vai trò khi tin nhắn có từ bạn chọn, như $rules. |
| Trình dựng máy chủ | Dựng trọn bộ kênh từ mẫu hoặc danh sách của bạn, xuất bố cục của bạn, khóa kênh. |
| Kênh đếm | Các kênh thoại có tên hiện số trực tiếp: thành viên, trực tuyến, boost, người có một vai trò. |
| Vai trò liên máy chủ | Một vai trò ở máy chủ này trao vai trò ở máy chủ khác. Dành cho cộng đồng có nhiều hơn một máy chủ. |
| Lệnh tùy chỉnh | Tạo lệnh gạch chéo của riêng bạn: văn bản hoặc thẻ, hình ảnh, vai trò sẽ trao hoặc gỡ, ai được dùng. |
| Tin GitHub | Đăng commit và bản phát hành mới của bất kỳ kho công khai nào. Không cần khóa. |
| Lời nhắc | Thành viên đặt lời nhắc bằng /remind, nhấp chuột phải vào tin nhắn hoặc nút trên bảng. Một lần, mỗi ngày hoặc mỗi tuần. |
| Nút vai trò | Bảng vai trò với nút hoặc menu, nhiều bảng, chế độ độc quyền và mô tả. Dựng hoàn toàn trong bảng điều khiển. |
| Thẻ (FAQ) | Bảng FAQ: câu hỏi và trả lời kèm hình ảnh, dưới dạng menu, nút hoặc mục có thể mở ra. |

### Trò chơi

| Mô-đun | Tác dụng |
| --- | --- |
| Máy chủ AMP | Trạng thái trực tiếp của các máy chủ game AMP CubeCoders, với nút bật, dừng và khởi động lại cho các vai trò được chọn. |
| Pháo đài | Game lâu đài: thu vàng, xây dựng, lập quân đội và đột kích các thành viên khác. |
| Đội esports | Thẻ đội với đội hình, ban huấn luyện và liên kết, cùng thông báo trận đấu và kết quả. |
| Nông trại | Game nông trại: trồng, thu hoạch, bán, mua thửa đất và leo bảng xếp hạng. |
| Máy chủ FiveM | Bảng trực tiếp của máy chủ FiveM: trực tuyến hay không, người chơi, nút tham gia, cảnh báo khi sập. |
| Game miễn phí | Thông báo các game được giữ miễn phí trên Epic, Steam, GOG, Ubisoft và itch.io. |
| Trò chơi nhỏ | Tung đồng xu, xúc xắc, quả cầu phép, oẳn tù tì, cờ ca-rô, đố vui và bảng xếp hạng. |
| Thợ máy | Game gara: sửa xe khi bạn vắng mặt, nhận tiền, mua khoang và dụng cụ. |
| Ghi chú bản vá | Đăng ghi chú bản vá của các game Steam ngay khi ra mắt. |
| Máy chủ RedM | Bảng trực tiếp của máy chủ RedM: trực tuyến hay không, người chơi, nút tham gia, cảnh báo khi sập. |

Để cài: nhấn **Cài đặt**, khởi động lại khi được yêu cầu, rồi bật mô-đun trong **Mô-đun** và điền biểu mẫu. Một số mô-đun cần thêm quyền hoặc một intent. Ví dụ AutoMod cần `MESSAGE_CONTENT=1`. Trang cửa hàng liệt kê những điều này trước khi bạn cài.

## Tự viết mô-đun

Mô-đun là một thư mục có `module.json` và `index.js`. Nó có thể thêm lệnh, phản ứng với sự kiện, xử lý nút và menu, chạy tác vụ nền, và giữ cài đặt cùng bảng dữ liệu riêng. Hãy sao chép một mô-đun nhỏ như `tags` từ danh mục rồi sửa. Tài liệu đầy đủ là [docs/modules.md](https://github.com/GuildOP/guildop/blob/main/docs/modules.md). Đặt thư mục vào `data/modules/` để thử, và mở pull request trong danh mục để chia sẻ.
