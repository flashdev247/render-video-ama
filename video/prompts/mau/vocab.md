Từ vựng theo `facts.vocab.words`. Mẫu học ngoại ngữ: nội dung ngoại ngữ chép từ `facts`, phải đúng chuẩn và tự nhiên; mọi chữ ngoại ngữ trong `voiceover` đặt trong `[[ ]]` (xem mục Đọc song ngữ). Không có ảnh (`image` luôn `null`). Tổng lời thoại có thể chỉ **40–130 từ**.

- Thêm khối `vocab` ở cấp gốc: `words` là 1–3 từ **chép từ** `facts.vocab.words` (`word`, `ipa`, `meaning`, `example_en`, `example_vi`; `word` và `example_en` giữ nguyên văn, `meaning` ≤ 60 ký tự).
- Cảnh giữa: mỗi từ đúng **một cảnh `word`**, theo thứ tự của `vocab.words` (màn hình tự hiện thẻ từ: từ, phiên âm, nghĩa, câu ví dụ). `title` ngắn kiểu "Từ số *1*" hoặc tình huống dùng từ.
- Lời thoại cảnh `word`: đọc từ trong `[[ ]]`, nói nghĩa, rồi đọc câu ví dụ trong `[[ ]]`, vd `"[[Resilient]]: kiên cường. Ví dụ: [[She is very resilient.]]"`.
- Có thể thêm 1 cảnh `point` (mẹo nhớ / cách dùng) trước `cta`.
- Hook rủ người xem học / thử đoán nghĩa; CTA mời luyện tập thêm ở link (`cta.url`).
