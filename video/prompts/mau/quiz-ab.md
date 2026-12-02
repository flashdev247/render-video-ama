Đố vui theo `facts.topic`: thêm khối `quiz` ở cấp gốc: `mock`, `a`, `b`, `correct` **lấy đúng** từ `facts.topic` (`a`/`b` được rút gọn ≤ 40 ký tự nhưng giữ ý). Cảnh giữa đúng 2 cảnh liền nhau:

- `choice`: `title` là câu hỏi (ý từ `facts.topic.question`), lời thoại giới thiệu 2 phương án rồi rủ người xem chọn ("Bạn chọn A hay B?"). Thêm `"hold": 3` (2–4 giây đếm ngược). Không nói đáp án.
- `answer`: `title` "Đáp án: *A*!" (hoặc B), lời thoại giải thích bằng ý của `facts.topic.why`.
- Hook rủ đoán ("Đố bạn…"), CTA hỏi người xem có đoán đúng không và mời bình luận A hoặc B trong caption.
