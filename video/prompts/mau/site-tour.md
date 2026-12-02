Quay trang web thật `facts.tour.url`, theo ý `facts.tour.angle`: 2–4 cảnh `tour`, mỗi cảnh cuộn tới một chữ trên trang.

- `target`: chép **nguyên văn** một mục trong `facts.tour.landmarks` (chữ đang hiện trên trang), mỗi cảnh một chữ khác nhau, nên theo thứ tự từ trên xuống.
- `action`: `tap` với nút / tab / link (con trỏ bấm vào), `scroll` với tiêu đề, khối nội dung (khoanh lại).
- `title` nói lợi ích của phần đó với người xem (không chép lại `target`), `voiceover` dẫn người xem như đang cầm điện thoại lướt cùng.
- Giá tiền trên trang bị làm mờ: không đọc, không nhắc con số giá. `kind` = `project` là trang của khách: khen phần giúp khách của họ, dùng `facts.project`; `kind` = `brand` là trang của {{BRAND_NAME}}.
