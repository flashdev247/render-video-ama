Dựng trang web demo 30 giây theo `facts.idea`: thêm khối `site` ở cấp gốc kịch bản và 2–4 cảnh `build`.

- `site.brand`: tên cửa hàng demo tự đặt (2–24 ký tự, không trùng thương hiệu có thật, không phải {{BRAND_NAME}}); `site.palette`: dùng `facts.idea.palette`.
- `site.sections`: 3–4 phần, phần đầu `hero`. Mỗi phần có `kind` (`hero` | `features` | `steps` | `cta`), `heading` (≤ 40 ký tự), tùy chọn `text` (≤ 90), `items` (2–4 mục ≤ 28 ký tự, bắt buộc với `features` / `steps`), `button` (≤ 18).
- Nội dung trang đúng ngành và mục tiêu trong `facts.idea`, chữ ngắn như trang thật. Không ghi giá, không số liệu.
- Mỗi cảnh `build` có `section` (0 = phần đầu) dựng phần đó: code gõ dần ở trên, trang hiện ra ở dưới. `section` tăng dần, có thể bỏ qua phần ít quan trọng. Lời thoại giải thích **vì sao** phần đó giúp khách (không đọc lại code).
- Hook nói rõ đây là dựng thử ("Thử dựng trang cho tiệm bánh trong 30 giây"); CTA nói đây là bản demo và mời người xem liên hệ {{BRAND_NAME}}.
