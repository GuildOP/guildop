# Cài đặt trong .env

Tệp `.env` trong thư mục GuildOP chứa các cài đặt. Khởi động lại sau khi đổi: `sudo systemctl restart guildop`. Tập lệnh cài đặt viết tệp này cho bạn.

## Bắt buộc

| Tên | Là gì |
| --- | --- |
| `PUBLIC_URL` | Địa chỉ trang của bạn, ví dụ `https://bot.example.com` |
| `DISCORD_TOKEN` | Token của bot. Giữ bí mật |
| `DISCORD_CLIENT_ID` | ID ứng dụng |
| `DISCORD_CLIENT_SECRET` | Mã bí mật ứng dụng khách OAuth2. Giữ bí mật |
| `GUILD_ID` | ID máy chủ Discord của bạn |

## Tùy chọn

| Tên | Mặc định | Tác dụng |
| --- | --- | --- |
| `EXTRA_GUILD_IDS` | trống | Tối đa hai máy chủ nữa (ví dụ máy chủ của đội ngũ), cách nhau bằng dấu phẩy. Mỗi máy chủ có cài đặt mô-đun riêng. Trang web thuộc về máy chủ chính |
| `ADMIN_USER_IDS` | trống | ID người dùng Discord là quản trị viên dù không có quyền Quản trị viên |
| `DEFAULT_LOCALE` | `en` | Ngôn ngữ của trang và của các tin nhắn mọi người đọc: `en`, `fr`, `es`, `pt-BR`, `de`, `it`, `nl`, `pl`, `tr`, `ru`, `ja`, `ko`, `zh-CN`, `vi`, `id`, hoặc [ngôn ngữ bạn thêm](https://github.com/GuildOP/guildop/blob/main/docs/translate.md). Khách truy cập có thể đổi cho riêng mình |
| `MESSAGE_CONTENT` | `0` | Đặt thành `1` để hiện tin nhắn do người dùng viết trên trang và trong nhật ký. Trước đó hãy bật **Message Content Intent** trong Developer Portal |
| `LOCAL_HOSTS` | trống | Các địa chỉ trên máy hoặc mạng của bạn mà mô-đun được gọi, cách nhau bằng dấu phẩy (bảng AMP, máy chủ trò chơi). Mọi địa chỉ riêng khác đều bị từ chối |
| `BACKUP_KEEP` | `14` | Số bản sao cơ sở dữ liệu hằng ngày được giữ. `0` để tắt |
| `HOSTED_BY` | trống | Nếu bạn lưu trữ GuildOP cho người khác: tên của bạn và nơi đặt máy chủ, hiện trong chính sách quyền riêng tư |
| `ANNOUNCE_INSTANCE` | `1` | Đặt thành `0` để bỏ qua lời chào chỉ gửi một lần. Xem bên dưới |
| `GITHUB_WEBHOOK_SECRET` | trống | Mã bí mật webhook GitHub. Xem [GitHub trong Discord](/docs/github) |
| `GITHUB_CHANGELOG_CHANNEL_ID` | trống | Kênh nhận các thay đổi mã |
| `GITHUB_RELEASES_CHANNEL_ID` | trống | Kênh nhận các phiên bản mới |

## Nâng cao

| Tên | Mặc định | Tác dụng |
| --- | --- | --- |
| `HOST` | `127.0.0.1` | Địa chỉ mà ứng dụng lắng nghe. Máy chủ web của bạn chuyển tên miền tới đó |
| `PORT` | `3000` | Cổng mà ứng dụng lắng nghe |
| `DATA_DIR` | `data` | Nơi chứa cơ sở dữ liệu SQLite và các mô-đun đã cài. Hãy sao lưu thư mục này |
| `NODE_ENV` | `production` | `development` bật đăng nhập thử nghiệm cục bộ |

## Bản sao lưu

GuildOP sao chép cơ sở dữ liệu vào `data/backups/` mỗi ngày và giữ 14 bản gần nhất (`BACKUP_KEEP`). `npm run backup` tạo một bản ngay, và chủ máy chủ Discord có thể tải một bản trong **Bảng điều khiển, Quyền riêng tư**. Các bản sao nằm trên cùng một máy: thỉnh thoảng hãy mang một bản đi nơi khác, kèm `data/secret.key`, tệp mở các khóa bạn nhập trong cài đặt mô-đun.

## Lời chào

Lần đầu một bản cài mới lên mạng, nó gửi một tin nhắn tới cộng đồng GuildOP: một ID cài đặt ngẫu nhiên, phiên bản, tên máy chủ và số thành viên. Không gì khác. Đặt `ANNOUNCE_INSTANCE=0` trước lần khởi động đầu tiên để bỏ qua. Mã nằm trong `server/hello.js`.
