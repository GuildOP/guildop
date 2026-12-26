# Xử lý sự cố và câu hỏi thường gặp

## Bot ngoại tuyến và nhật ký ghi "disallowed intents"

Developer Portal, ứng dụng của bạn, Bot: bật **Server Members Intent**, lưu, rồi khởi động lại.

## "Invalid redirect_uri" khi đăng nhập

URL chuyển hướng trong Developer Portal phải đúng chính xác là `https://YOUR-DOMAIN/api/auth/callback`, không có dấu gạch chéo ở cuối.

## "Bạn phải là thành viên của máy chủ Discord của chúng tôi"

Bạn phải ở trong máy chủ có ID là `GUILD_ID`.

## Trang không tải được qua HTTPS

Chờ một phút sau khi cài đặt. Nếu bạn dùng Cloudflare, kiểm tra bản ghi có trỏ tới IP máy chủ của bạn không. Sau đó xem nhật ký của proxy.

## Một vai trò có ổ khóa trong bảng điều khiển

Vai trò đó nằm trên vai trò của bot. Trong Discord, Cài đặt máy chủ, Vai trò, kéo vai trò **GuildOP** lên trên nó.

## Kênh trên trang trống hoặc không có chữ

Chỉ những kênh ai cũng đọc được mới hiện. Để hiện tin nhắn của người dùng, đặt `MESSAGE_CONTENT=1` và bật **Message Content Intent** trong Developer Portal.

## Thiếu một lệnh gạch chéo

Bật mô-đun của nó trong **Bảng điều khiển, Mô-đun**, chờ một phút rồi tải lại Discord. Xem [Lệnh](/docs/commands).

## Có dùng được trên nhiều máy chủ không?

Một bản cài chủ ý phục vụ một máy chủ chính, cộng tối đa hai máy chủ nữa cho các mô-đun. Trang web thuộc về máy chủ chính.

## Nó lưu gì về thành viên?

Trang quyền riêng tư của bạn liệt kê chính xác, theo các mô-đun bạn đã bật. Thành viên có thể tải xuống hoặc xóa dữ liệu của mình bằng `/privacy` hoặc trong hồ sơ. Không có trình theo dõi, và cookie duy nhất là để đăng nhập. Xem [Quyền riêng tư và Luật 25](/docs/privacy).

## Báo lỗi hoặc nhờ giúp đỡ ở đâu?

Mở một [issue trên GitHub](https://github.com/GuildOP/guildop/issues) hoặc vào Discord từ trang chủ. Muốn giúp phát triển? Xem [CONTRIBUTING](https://github.com/GuildOP/guildop/blob/main/CONTRIBUTING.md).
