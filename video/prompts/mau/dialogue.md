Hội thoại ngắn theo `facts.dialogue`. Mẫu học ngoại ngữ: nội dung ngoại ngữ chép từ `facts`, phải đúng chuẩn và tự nhiên; mọi chữ ngoại ngữ trong `voiceover` đặt trong `[[ ]]` (xem mục Đọc song ngữ). Không có ảnh (`image` luôn `null`). Tổng lời thoại có thể chỉ **40–130 từ**.

- Cảnh giữa: 4–6 cảnh `line` liên tiếp, **chép đúng thứ tự, nhân vật và câu** của `facts.dialogue.lines`: `speaker` `a` hoặc `b` (hai nhân vật minh họa), `title` là câu ngoại ngữ (≤ 80 ký tự, được đánh dấu *cụm đáng nhớ*), `body` là câu dịch tiếng Việt.
- Lời thoại cảnh `line`: **chỉ** câu ngoại ngữ đó, đặt trọn trong `[[ ]]` (mỗi nhân vật một giọng bản xứ), vd `"[[How was your day?]]"`.
- Sau hội thoại: 1 cảnh `point` người dẫn giải thích bằng tiếng Việt cụm đáng nhớ (theo `facts.dialogue.takeaway`), được đọc cụm đó trong `[[ ]]`.
- Hook nêu tình huống ("Đồng nghiệp hỏi thăm cuối ngày, bạn đáp sao?"); CTA mời luyện tập thêm ở link.
