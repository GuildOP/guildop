# Lệnh

Lệnh gạch chéo được đăng ký riêng cho từng máy chủ, chỉ cho các mô-đun đang bật. Gõ `/` trong Discord để xem.

## Có sẵn

| Lệnh | Mô-đun | Ai dùng được | Tác dụng |
| --- | --- | --- | --- |
| `/rank [user]` | Cấp độ | Mọi người | Hiện cấp độ và XP của bạn, hoặc của người khác |
| `/leaderboard` | Cấp độ | Mọi người | Thành viên có nhiều XP nhất |
| `/privacy` | Quyền riêng tư | Mọi người | Đọc chính sách, tải xuống hoặc xóa dữ liệu của mình |
| `/embed` | Trình soạn embed | Quản lý máy chủ | Mở trình soạn embed |
| **Sửa trong GuildOP** | Trình soạn embed | Quản lý máy chủ | Nhấp chuột phải vào tin nhắn của bot, rồi Ứng dụng, để sửa nó |
| `/warn user [reason]` | Kiểm duyệt | Kiểm duyệt thành viên | Cảnh cáo một thành viên và lưu hồ sơ vụ việc |
| `/warnings user` | Kiểm duyệt | Kiểm duyệt thành viên | Hiện lịch sử của một thành viên |
| `/timeout user duration [reason]` | Kiểm duyệt | Kiểm duyệt thành viên | Hạn chế một thành viên: `10m`, `1h30`, `2d`, tối đa 28 ngày |
| `/untimeout user` | Kiểm duyệt | Kiểm duyệt thành viên | Kết thúc hạn chế |
| `/kick user [reason]` | Kiểm duyệt | Đuổi thành viên | Đuổi một thành viên |
| `/ban user [reason] [duration] [delete_days]` | Kiểm duyệt | Cấm thành viên | Cấm vĩnh viễn hoặc trong một thời gian (`7d`), và có thể xóa tin nhắn từ 0 đến 7 ngày gần nhất |
| `/unban user` | Kiểm duyệt | Cấm thành viên | Bỏ cấm một người, bằng ID của họ |
| `/purge count [user] [only]` | Kiểm duyệt | Quản lý tin nhắn | Xóa các tin nhắn gần đây, của một người hoặc một loại |
| `/slowmode duration [channel]` | Kiểm duyệt | Quản lý kênh | Bắt mọi người chờ giữa hai tin nhắn |
| `/lock [channel]`, `/unlock [channel]` | Kiểm duyệt | Quản lý kênh | Đóng một kênh, rồi trả nó về đúng như trước |
| `/note user text` | Kiểm duyệt | Kiểm duyệt thành viên | Ghi chú của đội ngũ, thành viên không được báo |
| `/nick user [name]` | Kiểm duyệt | Quản lý biệt danh | Đổi hoặc xóa một biệt danh |
| `/case show`, `reason`, `delete` | Kiểm duyệt | Kiểm duyệt thành viên | Đọc, sửa hoặc xóa một vụ việc. Vụ việc của người khác cần quyền Quản lý máy chủ |
| **Cảnh cáo**, **Lịch sử** | Kiểm duyệt | Kiểm duyệt thành viên | Nhấp chuột phải vào một thành viên, rồi Ứng dụng |
| `/xp action user amount` | Cấp độ | Quản lý máy chủ | Cho, bớt hoặc đặt XP |
| `/help` | Lệnh hằng ngày | Mọi người | Những gì bot làm được cho bạn |
| `/settings` | Lệnh hằng ngày | Mọi người | Ngôn ngữ của bạn và văn bản đơn giản |
| `/userinfo`, `/serverinfo`, `/avatar` | Lệnh hằng ngày | Mọi người | Về một thành viên, về máy chủ, một hình ảnh |
| `/afk [reason]` | Lệnh hằng ngày | Mọi người | Báo rằng bạn đang vắng khi có người nhắc đến bạn |
| `/report user` | Lệnh hằng ngày | Mọi người | Báo riêng cho đội ngũ. Ngoài ra: nhấp chuột phải vào tin nhắn, Ứng dụng |
| `/say [channel]` | Lệnh hằng ngày | Quản lý máy chủ | Viết với tư cách bot |

Lệnh kiểm duyệt bị giới hạn bởi quyền Discord, nên chỉ những người vốn có thể kiểm duyệt mới thấy. Chúng ghi vào kênh nhật ký kiểm duyệt bạn chọn, và có thể gửi tin nhắn riêng cho thành viên.

## Từ các mô-đun

Phần lớn mô-đun trong cửa hàng hoạt động bằng bảng và nút mà bạn đăng từ bảng điều khiển. Những mô-đun này thêm lệnh:

| Lệnh | Mô-đun |
| --- | --- |
| `/ticket` | Ticket |
| `/remind`, `/reminders` | Lời nhắc |
| `/birthday` | Sinh nhật |
| `/suggest` | Góp ý |
| `/poll` | Bình chọn |
| `/giveaway` | Tặng quà |
| `/event` | Sự kiện |
| `/activity` | Báo cáo hoạt động |
| `/quarantine`, `/release` | Chống nuke |
| `/bastion` | Pháo đài |
| `/farm` | Nông trại |
| `/game` | Trò chơi nhỏ |
| `/invites` | Theo dõi lời mời |
| `/garage` | Thợ máy |
| `/role` | Thao tác vai trò |

**Lệnh tùy chỉnh** cho phép bạn tạo lệnh riêng.

## Chào mừng và vai trò tự động

Chúng không có lệnh. Tin chào mừng và vai trò tự động chạy khi có người vào hoặc rời đi.

## Không thấy một lệnh?

1. Kiểm tra xem mô-đun đã bật trong **Bảng điều khiển, Mô-đun** chưa.
2. Chờ Discord một phút, rồi tải lại bằng `Ctrl+R`.
3. Kiểm tra xem bot có được mời với phạm vi `applications.commands` không.
