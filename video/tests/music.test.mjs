import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { MOODS, pickTrack } from '../lib/music.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILES = readdirSync(join(ROOT, 'assets', 'music'));

test('mỗi tâm trạng dùng trong MOODS đều có ít nhất 2 bài nhạc', () => {
    for (const mood of new Set(Object.values(MOODS).flat())) {
        const count = FILES.filter((f) => new RegExp(`^${mood}(-\\d+)?\\.mp3$`).test(f)).length;
        assert.ok(count >= 2, `${mood}: ${count} bài`);
    }
});

test('video liên tiếp cùng mẫu xoay vòng nhiều bài, đúng tâm trạng của mẫu', () => {
    const picks = [1, 2, 3, 4, 5, 6].map((id) => pickTrack(FILES, 'tips', id));
    assert.ok(new Set(picks).size >= 4, picks.join(', '));
    for (const p of picks) assert.match(p, /^(upbeat|energetic|chill)(-\d+)?\.mp3$/);
    assert.notEqual(picks[0], picks[1]);
    assert.equal(pickTrack(FILES, 'tips', 3), picks[2], 'cùng video thì cùng bài');
    assert.match(pickTrack(FILES, 'review-quote', 10), /^(warm|chill)/);
});

test('mẫu lạ hoặc không có bài hợp tâm trạng thì chọn trong mọi bài; không có nhạc thì null', () => {
    assert.ok(FILES.includes(pickTrack(FILES, 'mau-moi', 'tiêu đề')));
    assert.equal(pickTrack(['a.mp3', 'README.md'], 'tips', 5), 'a.mp3');
    assert.equal(pickTrack(['README.md'], 'tips', 5), null);
});
