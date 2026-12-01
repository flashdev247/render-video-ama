# Nhạc nền

13 bài nhạc không lời **tự tạo bằng code** (`scripts/make-audio.py`), thuộc về dự án, không lo bản quyền. Tên file
`<tâm trạng>[-số].mp3`:

| Tâm trạng | File | Nhịp |
|---|---|---|
| `upbeat` (vui tươi) | `upbeat`, `upbeat-2`, `upbeat-3` | 108–118 BPM |
| `energetic` (sôi động) | `energetic`, `energetic-2` | 124–128 BPM |
| `corporate` (chuyên nghiệp) | `corporate`, `corporate-2`, `corporate-3` | 96–104 BPM |
| `warm` (ấm áp) | `warm`, `warm-2`, `warm-3` | 84–90 BPM |
| `chill` (nhẹ, thư giãn) | `chill`, `chill-2` | 76–80 BPM |

Mỗi mẫu video hợp với vài tâm trạng (`lib/music.mjs`, `MOODS`), ví dụ `tips` dùng upbeat / energetic / chill, `review-quote`
dùng warm / chill. `scripts/render.mjs` chọn trong các bài đó **xoay vòng theo mã video**, nên các video liên tiếp cùng mẫu
không trùng một bài, còn cùng một video render lại vẫn ra cùng bài.

Mỗi bài là một vòng lặp liền (16 ô nhịp). Render tự lặp đủ thời lượng, để nhạc ~22% và **tự nhỏ đi khi có giọng đọc**
(sidechain), vào nhẹ 0,3 giây, tắt dần 2 giây cuối.

Tạo thêm / tạo lại (cần `numpy` + ffmpeg, chỉ chạy trên máy, kết quả commit vào repo). Mặc định chỉ tạo file còn thiếu,
`--force` tạo lại tất cả:

```bash
cd video && pip install numpy && python3 scripts/make-audio.py
```

Muốn thêm bài: thêm dòng vào `MUSIC` trong `scripts/make-audio.py`, hoặc thả file `<tâm trạng>-<số>.mp3` vào thư mục này.
Chỉ dùng nhạc **được phép dùng thương mại, không cần ghi nguồn**.
