// Chọn nhạc nền cho video: mỗi mẫu hợp với vài tâm trạng, mỗi tâm trạng có nhiều bài (assets/music/<tâm trạng>[-số].mp3,
// tạo bằng scripts/make-audio.py). Xoay vòng theo mã video để các video liên tiếp (cùng mẫu) không cùng một bài.

/** Tâm trạng nhạc hợp với từng mẫu (bài đầu tiên ưu tiên khi chỉ có ít nhạc). */
export const MOODS = Object.freeze({
    tips: ['upbeat', 'energetic', 'chill'],
    'project-showcase': ['corporate', 'warm'],
    'review-quote': ['warm', 'chill'],
    'before-after': ['corporate', 'energetic'],
    'myth-fact': ['upbeat', 'energetic'],
    'web-build': ['energetic', 'upbeat'],
    'quiz-ab': ['upbeat', 'energetic'],
    'chat-skit': ['warm', 'chill', 'upbeat'],
    'site-tour': ['corporate', 'chill'],
    'quiz-lang': ['upbeat', 'chill'],
    checklist: ['upbeat', 'corporate'],
    mistake: ['energetic', 'upbeat'],
});

const AUDIO = /\.(mp3|m4a|wav)$/i;

/** Số cố định từ chuỗi (dự phòng khi không có mã video). */
export function seedOf(text) {
    return [...String(text || '')].reduce((s, c) => (s * 31 + c.codePointAt(0)) >>> 0, 7);
}

/**
 * Bài nhạc cho video: các bài thuộc tâm trạng của mẫu, chọn theo mã video (key). Mẫu lạ hoặc không có bài hợp tâm trạng
 * thì chọn trong mọi bài. Không có bài nào thì null.
 *
 * @param {string[]} files tên file trong assets/music
 * @param {string} template mẫu video
 * @param {number|string} key mã video (hoặc chuỗi bất kỳ)
 */
export function pickTrack(files, template, key) {
    const tracks = files.filter((f) => AUDIO.test(f)).sort();
    if (!tracks.length) return null;
    const moods = MOODS[template] || [];
    const pool = tracks.filter((f) => moods.some((m) => new RegExp(`^${m}(-\\d+)?\\.`, 'i').test(f)));
    const list = pool.length ? pool : tracks;
    const n = typeof key === 'number' && Number.isFinite(key) ? Math.abs(Math.trunc(key)) : seedOf(key);

    return list[n % list.length];
}
