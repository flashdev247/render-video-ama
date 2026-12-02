Phát âm theo `facts.pronounce`. Mẫu học ngoại ngữ: từ và phiên âm chép từ `facts`; mọi chữ ngoại ngữ trong `voiceover` đặt trong `[[ ]]` (xem mục Đọc song ngữ). Không có ảnh (`image` luôn `null`). Tổng lời thoại có thể chỉ **40–130 từ**.

- Thêm khối `pronounce` ở cấp gốc: `focus` (âm đang luyện, ≤ 40 ký tự, theo `facts.pronounce.focus`) và `words` là 2–4 từ **chép từ** `facts.pronounce.words` (`word`, `ipa` giữ nguyên; `tip` ≤ 120 ký tự: mẹo đặt lưỡi / môi / hơi bằng tiếng Việt).
- Cảnh giữa: mỗi từ đúng **một cảnh `sound`**, theo thứ tự của `pronounce.words` (màn hình tự hiện từ, phiên âm, sóng âm, mẹo). `title` ngắn nói điểm cần chú ý ("Bật hơi *âm cuối*").
- Lời thoại cảnh `sound`: đọc từ trong `[[ ]]` hai lần (lần hai sau mẹo), vd `"[[school]]. Cuối từ cong lưỡi chạm răng trên, nghe rõ âm l. Nghe lại: [[school]]."`.
- Có thể thêm 1 cảnh `point` (lỗi người Việt hay mắc với âm này) trước `cta`.
- Hook nêu lỗi phát âm hay gặp ("Đọc sai âm cuối là mất điểm nói"); CTA mời luyện nói thêm ở link.
