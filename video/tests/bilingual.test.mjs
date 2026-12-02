// Lời thoại song ngữ: [[…]] đọc bằng giọng ngoại ngữ.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bilingualError, segments, stripMarks } from '../lib/bilingual.mjs';
import { resolveBrand } from '../lib/brand.mjs';
import { sceneVoices } from '../lib/compose.mjs';
import { plain } from '../templates/base.mjs';

test('tách đoạn tiếng Việt / ngoại ngữ, dấu câu lẻ dính vào đoạn trước', () => {
    assert.deepEqual(segments('Từ hôm nay là [[resilient]], nghĩa là kiên cường.'), [
        { text: 'Từ hôm nay là', foreign: false },
        { text: 'resilient,', foreign: true },
        { text: 'nghĩa là kiên cường.', foreign: false },
    ]);
    assert.deepEqual(segments('[[How are you?]]'), [{ text: 'How are you?', foreign: true }]);
    assert.deepEqual(segments('Chỉ tiếng Việt.'), [{ text: 'Chỉ tiếng Việt.', foreign: false }]);
    // Đoạn mở đầu bằng gạch ngang / ngoặc làm giọng đọc trả rỗng: bỏ ký tự đó
    assert.deepEqual(segments('[[Impressive]] – ấn tượng. ([[I am fine]])'), [
        { text: 'Impressive', foreign: true },
        { text: 'ấn tượng.', foreign: false },
        { text: 'I am fine', foreign: true },
    ]);
});

test('kiểm cú pháp [[ ]]', () => {
    assert.equal(bilingualError('Nói [[hello]] và [[goodbye]].'), null);
    assert.equal(bilingualError('Không có dấu.'), null);
    assert.match(bilingualError('Nói [[hello.'), /thiếu \]\]/);
    assert.match(bilingualError('Nói hello]].'), /thiếu \[\[/);
    assert.match(bilingualError('[[a [[b]] c]]'), /lồng/);
    assert.match(bilingualError('Nói [[ ]] đi'), /rỗng/);
});

test('phụ đề / đếm từ bỏ dấu [[ ]]', () => {
    assert.equal(stripMarks('Là [[resilient]].'), 'Là resilient.');
    assert.equal(plain('Là [[resilient]] *nhé*'), 'Là resilient nhé');
});

test('sceneVoices: đoạn ngoại ngữ đọc giọng foreign, nhân vật b của dialogue đọc foreign_2', () => {
    const brand = resolveBrand({ brand: { voices: { host: 'vi-VN-NamMinhNeural', foreign: 'en-GB-SoniaNeural' } } });
    const script = {
        voice: 'vi-VN-HoaiMyNeural',
        scenes: [
            { type: 'hook', voiceover: 'Học một từ mới.' },
            { type: 'word', voiceover: 'Từ hôm nay là [[resilient]].' },
            { type: 'line', speaker: 'a', voiceover: '[[How was your day?]]' },
            { type: 'line', speaker: 'b', voiceover: '[[Pretty good, thanks!]]' },
        ],
    };
    const v = sceneVoices(script, brand);
    assert.equal(v.voice, 'vi-VN-NamMinhNeural');
    assert.equal(v.segments[0], null, 'cảnh không có [[ ]] đọc như cũ');
    assert.deepEqual(v.segments[1], [{ text: 'Từ hôm nay là', voice: 'vi-VN-NamMinhNeural' }, { text: 'resilient.', voice: 'en-GB-SoniaNeural' }]);
    assert.deepEqual(v.segments[2], [{ text: 'How was your day?', voice: 'en-GB-SoniaNeural' }]);
    assert.deepEqual(v.segments[3], [{ text: 'Pretty good, thanks!', voice: 'en-US-GuyNeural' }]);
    assert.deepEqual(v.voices, [null, null, null, null]);
});
