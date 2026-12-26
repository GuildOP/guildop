# Bắt đầu

GuildOP là bot Discord có trang web, làm cho **một máy chủ**. Miễn phí và mã nguồn mở (MIT). Trang này đưa bạn từ con số không đến một bot đang chạy.

## Bạn cần gì

- Một máy chủ Discord mà bạn là chủ hoặc quản trị viên.
- Một máy chủ Linux nhỏ (Ubuntu) và một tên miền, hoặc [bản được lưu trữ sẵn](https://guildop.xyz/host) nếu bạn không muốn tự vận hành.
- Khoảng mười phút.

## 1. Tạo ứng dụng Discord

1. Mở [Discord Developer Portal](https://discord.com/developers/applications) và tạo một ứng dụng.
2. Trong **Bot**, bật **Server Members Intent**. Sao chép token của bot.
3. Trong **OAuth2**, sao chép ID ứng dụng khách và mã bí mật ứng dụng khách. Thêm URL chuyển hướng này: `https://YOUR-DOMAIN/api/auth/callback`.
4. Mời bot vào máy chủ của bạn với phạm vi `bot` và `applications.commands` cùng quyền **Quản trị viên**, hoặc các quyền mà mô-đun của bạn liệt kê.

## 2. Cài đặt

Trên máy chủ, bằng người dùng thường có sudo:

```bash
git clone https://github.com/GuildOP/guildop.git ~/guildop
cd ~/guildop
sudo bash scripts/install.sh
bash scripts/setup.sh
```

Trình cài đặt hỏi tên miền và thông tin Discord, ghi `.env`, dựng trang web và khởi động dịch vụ. HTTPS được thiết lập sẵn cho bạn.

## 3. Những bước đầu

1. Mở trang của bạn và đăng nhập bằng Discord. Bạn phải là thành viên của máy chủ.
2. Mở **Bảng điều khiển**. Quản trị viên là những người có quyền Quản trị viên hoặc Quản lý máy chủ trên máy chủ Discord của bạn, cộng với các ID trong `ADMIN_USER_IDS`.
3. Vào **Mô-đun** và bật những gì bạn muốn: tin chào mừng, vai trò tự động, cấp độ, kiểm duyệt.
4. Vào **Trang web** để đặt tên, khẩu hiệu và ngôn ngữ, và **Giao diện** để chọn màu và bố cục.
5. Viết nội dung trang chủ trong **Trang web**, rồi thêm trang và tin tức.

## Luôn cập nhật

```bash
cd ~/guildop && bash scripts/update.sh
```

Lệnh này sao lưu cơ sở dữ liệu, tải phiên bản mới nhất, dựng lại và khởi động lại. Đọc [nhật ký thay đổi](https://github.com/GuildOP/guildop/blob/main/CHANGELOG.md) trước nếu bạn muốn biết có gì thay đổi.

## Tiếp theo

- [Bảng điều khiển](/docs/admin)
- [Lệnh](/docs/commands)
- [Mô-đun](/docs/modules)
- [Cài đặt trong .env](/docs/config)
