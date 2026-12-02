Lỗi hay sai. Mẫu chữ ngắn: chỉ dùng câu hỏi, mục, ý có trong `facts` (và `facts.knowledge` nếu có), không bịa số liệu, điểm số hay cam kết kết quả. Không có ảnh (`image` luôn `null`). Tổng lời thoại có thể chỉ **40–130 từ**.

- 1–2 cặp cảnh `wrong` (cách hiểu / làm sai hay gặp) → `right` (cách đúng).
- Từ chủ đề website (`facts.question`): lấy ý sai từ `facts.question.explanation`, `right` phải nêu đúng `facts.question.answer`.
- Từ ý tưởng của brand: `wrong` theo `facts.mistake.wrong`, `right` theo `facts.mistake.right`.
