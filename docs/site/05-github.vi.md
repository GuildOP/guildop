# GitHub trong Discord

GuildOP có thể đăng hoạt động của kho mã lên Discord: commit đẩy lên một nhánh, pull request đã gộp và bản phát hành. Tính năng này là tùy chọn và tắt cho đến khi bạn đặt mã bí mật.

## Thiết lập

1. Tạo hai kênh văn bản, ví dụ `#changelog` và `#patch-notes`. Cho bot quyền xem và gửi tin nhắn ở đó.
2. Sao chép ID của chúng (chế độ nhà phát triển trong Discord, nhấp chuột phải vào kênh, Sao chép ID kênh).
3. Thêm các dòng này vào `.env`, rồi khởi động lại GuildOP:

   ```
   GITHUB_WEBHOOK_SECRET=a-long-random-string
   GITHUB_CHANGELOG_CHANNEL_ID=123456789012345678
   GITHUB_RELEASES_CHANNEL_ID=123456789012345679
   ```

   `GITHUB_RELEASES_CHANNEL_ID` là tùy chọn. Không có nó, bản phát hành sẽ vào kênh thay đổi.
4. Trong kho hoặc tổ chức GitHub của bạn, mở Settings, Webhooks, Add webhook:
   - Payload URL: `https://your-site.example/api/github/webhook`
   - Content type: `application/json`
   - Secret: cùng đoạn văn bản với `GITHUB_WEBHOOK_SECRET`
   - Events: Pushes, Pull requests, Releases

GitHub gửi một ping khi bạn lưu. Dấu tích xanh nghĩa là mã bí mật khớp.

## Những gì được đăng

| Sự kiện GitHub | Kênh | Tin nhắn |
| --- | --- | --- |
| Push lên một nhánh | thay đổi | Mỗi commit một phần: hash ngắn, tiêu đề, nội dung, tác giả và số tệp |
| Pull request được gộp | thay đổi | Tiêu đề, mô tả, các dòng thay đổi |
| Bản phát hành được công bố | bản phát hành | Tên và ghi chú của bản phát hành |

Bản nháp, nhánh bị xóa và pull request đóng mà không gộp đều bị bỏ qua. Tin nhắn không bao giờ ping ai.

## Xử lý sự cố

- **Dấu X đỏ trên GitHub, 401.** Mã bí mật khác nhau. Sao chép lại, không có dấu cách và không có tiền tố `GITHUB_WEBHOOK_SECRET=`.
- **Dấu X đỏ, 404.** `GITHUB_WEBHOOK_SECRET` đang trống trong `.env`, hoặc dịch vụ chưa được khởi động lại.
- **Xanh nhưng Discord không có gì.** Kiểm tra ID kênh và xem bot có gửi được tin nhắn trong các kênh đó không.
