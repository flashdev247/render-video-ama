Thử dịch câu theo `facts.translate`. Mẫu học ngoại ngữ: nội dung ngoại ngữ chép từ `facts`, phải đúng chuẩn và tự nhiên; mọi chữ ngoại ngữ trong `voiceover` đặt trong `[[ ]]` (xem mục Đọc song ngữ). Không có ảnh (`image` luôn `null`). Tổng lời thoại có thể chỉ **40–130 từ**.

- Thêm khối `translate` ở cấp gốc: `vi`, `en` **chép nguyên văn** từ `facts.translate`; `note` (không bắt buộc) ≤ 20 từ theo ý `facts.translate.note` (cấu trúc / từ đáng nhớ).
- Cảnh giữa đúng 2 cảnh liền nhau: `ask` (`title` ngắn như "Dịch câu này nhé", lời thoại đọc câu tiếng Việt rồi rủ người xem tự dịch, thêm `"hold": 3`; **không** nói câu đáp án) → `solution` (`title` "Đáp án *…*" ngắn, lời thoại đọc câu đáp án trong `[[ ]]` rồi giải thích ngắn).
- Có thể thêm 1 cảnh `point` (lỗi hay gặp khi dịch câu này) trước `cta`.
- Hook thách thức ("Thử dịch câu này trong 3 giây"); CTA hỏi người xem dịch đúng không và mời luyện tập thêm ở link.
