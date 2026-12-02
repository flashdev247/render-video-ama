Câu hỏi trắc nghiệm `facts.question`. Mẫu chữ ngắn: chỉ dùng câu hỏi, mục, ý có trong `facts` (và `facts.knowledge` nếu có), không bịa số liệu, điểm số hay cam kết kết quả. Không có ảnh (`image` luôn `null`). Tổng lời thoại có thể chỉ **40–130 từ**.

- Thêm khối `quiz_lang` ở cấp gốc: `stem`, `options` (2–4), `answer` **chép nguyên văn** từ `facts.question`; `explanation` là giải thích ≤ 20 từ theo ý `facts.question.explanation`.
- Cảnh giữa đúng 2 cảnh liền nhau: `question` (`title` ngắn như "Chọn đáp án đúng", lời thoại đọc đề và các phương án rồi rủ chọn, thêm `"hold": 3`, không nói đáp án) → `reveal` (`title` "Đáp án: *…*", lời thoại nói đáp án và giải thích).
- Brief có `facts.question.trap` (phương án dễ nhầm): thêm `quiz_lang.trap` = `{ "option": <chép nguyên văn facts.question.trap.option>, "why": <vì sao sai, ≤ 20 từ> }`; lời thoại cảnh `reveal` nói thêm vì sao phương án đó sai.
