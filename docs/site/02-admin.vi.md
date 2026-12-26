# Bảng điều khiển

Mọi thứ về bot và trang web đều được quản lý từ **Bảng điều khiển** ở thanh trên cùng. Chỉ quản trị viên của máy chủ Discord mới thấy nó.

## Mô-đun

Mỗi tính năng là một mô-đun bạn có thể bật, tắt và chỉnh bằng biểu mẫu. Kênh và vai trò được chọn từ danh sách. Ổ khóa cạnh một vai trò nghĩa là vai trò đó nằm trên vai trò của bot: trong Discord, hãy kéo vai trò **GuildOP** lên trên các vai trò mà nó phải trao.

Kênh hoặc vai trò chưa có? **Tạo** cạnh danh sách sẽ tạo nó trên máy chủ và chọn luôn cho bạn. **Tạo tất cả** ở đầu mô-đun tạo mọi kênh và vai trò còn thiếu, và cho bạn xem danh sách trước. Các kênh dành cho đội ngũ là kênh riêng tư.

**Gợi ý** dưới ô tin nhắn đưa cho bạn các đoạn văn viết sẵn bằng ngôn ngữ của trang. Chọn một đoạn rồi sửa theo ý bạn.

## Cửa hàng mô-đun

Cài thêm mô-đun từ danh mục chính thức chỉ với một lần nhấn. Mỗi mô-đun hiển thị lệnh, quyền bot cần và các bước thiết lập trước khi bạn cài. Sau đó khởi động lại bot (cửa hàng sẽ báo khi nào) và bật mô-đun trong **Mô-đun**. Xem [Mô-đun](/docs/modules).

## Giao diện

Chọn chế độ mặc định (tối, hơi tối hoặc sáng), một bộ màu hoặc màu nhấn của riêng bạn, bố cục (thanh trên hoặc thanh bên), độ bo góc, phông chữ và kiểu phần đầu trang. Khách truy cập vẫn có thể tự đổi chế độ cho mình.

## Trang web

Tên trang, khẩu hiệu, mô tả, chân trang, ngôn ngữ, liên kết mời Discord, trang đội ngũ và danh sách thành viên. **Nội dung trang chủ** được viết ở đây bằng Markdown.

## Ngôn ngữ

Trang web và bot nói được 15 ngôn ngữ, và [thêm một ngôn ngữ](https://github.com/GuildOP/guildop/blob/main/docs/translate.md) chỉ cần một tệp. Nội dung của riêng bạn (trang chủ, các trang, tin tức, tin nhắn của mô-đun) giữ nguyên như bạn viết. Để có chúng bằng ngôn ngữ khác, chọn ngôn ngữ đó ở đầu **Trang web**, **Các trang** hoặc **Tin tức** rồi nhập bản dịch. Chỗ nào để trống sẽ hiện nội dung gốc.

Mỗi ngôn ngữ có địa chỉ riêng (`/de/`, `/es/`…), nên công cụ tìm kiếm có thể tìm thấy trang của bạn bằng mọi ngôn ngữ.

## Embed

Trình soạn trực quan cho tin nhắn Discord đẹp mắt: xem trước trực tiếp, mẫu có sẵn, trường, nút liên kết và nhiều embed trong một tin nhắn. Đăng vào kênh, hoặc nhập một tin nhắn bot đã gửi rồi sửa. Trong Discord, `/embed` hoặc thao tác nhấp chuột phải **Sửa trong GuildOP** cũng mở nó.

## Kênh trên trang web

Hiện các tin nhắn mới nhất của một kênh Discord công khai trên trang chủ, trang tin tức hoặc trang riêng của nó. Chỉ những kênh ai cũng đọc được mới có trong danh sách, nên kênh riêng tư không bao giờ bị lộ. Để hiện tin nhắn do người dùng viết, hãy bật `MESSAGE_CONTENT` (xem [Cài đặt](/docs/config)).

## Tin tức và trang

Tin tức và trang tùy chỉnh được viết bằng Markdown, có cả bảng và khối mã. Bạn có thể đổi tên mục tin tức và trang đội ngũ.

## Thành viên và quyền riêng tư

Thành viên đăng nhập bằng Discord và có hồ sơ. Ở đó họ có thể tải xuống hoặc xóa dữ liệu của mình. Trang quyền riêng tư được tạo sẵn cho bạn; hãy sửa nó trong **Các trang** nếu bạn thay đổi những gì mình thu thập.
