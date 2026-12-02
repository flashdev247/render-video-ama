// Dựng composition HTML cho từng mẫu với mốc giọng đọc giả (không cần edge-tts / ffmpeg / Chrome):
// kiểm tra màu, logo, avatar lấy theo brand và không còn màu thương hiệu cũ viết cứng.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolveBrand } from '../lib/brand.mjs';
import { compose } from '../lib/compose.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(`../samples/${p}`, import.meta.url), 'utf8'));
const NAMES = ['tips', 'project-showcase', 'review-quote', 'before-after', 'myth-fact', 'web-build', 'quiz-ab', 'chat-skit', 'site-tour', 'quiz-lang', 'checklist', 'mistake', 'vocab', 'translate', 'dialogue', 'pronounce'];
// Màu thương hiệu bản gốc (cam, xanh navy, navy đậm) viết dạng RGB để chính file test không chứa mã màu cũ
const OLD_RGB = [[249, 115, 22], [11, 31, 58], [7, 20, 39]];
const hex = (rgb) => `#${rgb.map((n) => n.toString(16).padStart(2, '0')).join('')}`;
const OLD = new RegExp(OLD_RGB.flatMap((c) => [hex(c), c.join(',\\s*')]).join('|'), 'i');

/** Mốc thời gian giả: mỗi từ 0,3 giây. */
function fakeTimings(script) {
    let cursor = 0;
    return script.scenes.map((s, index) => {
        // Giọng đọc thật (edge-tts) không trả dấu [[ ]] của lời thoại song ngữ
        const words = s.voiceover.replace(/\[\[|\]\]/g, '').split(/\s+/u).map((w, i) => ({ t: i * 0.3, d: 0.25, w }));
        const voice = words.length * 0.3;
        const dur = Math.max(2.4, 0.3 + voice + 0.45 + (s.hold ?? 0));
        const t = { index, start: cursor, dur, voice, voiceAt: 0.3, words };
        cursor += dur;
        return t;
    });
}

async function build(name, briefPatch = null, opts = {}) {
    const script = read(`${name}.script.json`);
    const brief = { ...read(`${name}.brief.json`), ...(briefPatch ?? {}) };
    const brand = resolveBrand(brief);
    const images = new Map((brief.images ?? []).map((src, i) => [src, { file: `img-${i}.jpg`, width: 1000, height: 2000 }]));
    const tour = name === 'site-tour' ? { file: 'page.jpg', height: 3000, points: script.scenes.filter((s) => s.type === 'tour').map(() => ({ rect: { x: 20, y: 600, w: 200, h: 40 } })) } : null;
    const timings = fakeTimings(script);
    return compose({ script, brief, brand, timings, voiceFiles: timings.map((t) => ({ file: `voice-${t.index}.mp3` })), images, tour, ...opts });
}

for (const name of NAMES) {
    test(`dựng ${name}: màu theo brand, không còn màu cũ viết cứng`, async () => {
        const { html, duration } = await build(name);
        assert.ok(duration > 10);
        assert.doesNotMatch(html, OLD);
        assert.match(html, /--accent: #[0-9A-F]{6};/);
        assert.match(html, /data-composition-id="main"/);
    });
}

test('màu brand đi vào biến CSS và nền phụ đề karaoke', async () => {
    const { html } = await build('tips', { brand: { name: 'Tiệm Hoa', colors: { accent: '#E11D48', primary: '#1F2937', background: '#111827' } } });
    assert.match(html, /--accent: #E11D48;/);
    assert.match(html, /--primary: #1F2937;/);
    assert.match(html, /--bg: #111827;/);
    assert.match(html, /rgba\(225,29,72,1\)/);
});

test('không có logo: logo góc và cảnh CTA hiện tên brand dạng chữ', async () => {
    const { html } = await build('myth-fact', { brand: { name: 'Tiệm <Hoa> Nhỏ', host: 'tiemhoa.vn' } });
    assert.match(html, /class="logo logo-text"[^>]*>Tiệm &lt;Hoa&gt; Nhỏ</);
    assert.match(html, /class="big-logo big-logo-text"/);
    assert.match(html, /<div class="pill">example\.com<\/div>/); // brief.cta.label ưu tiên hơn brand
    assert.doesNotMatch(html, /logo\.png/);
});

test('có logo: dùng file logo đã tải vào work', async () => {
    const { html } = await build('tips', null, { logoFile: 'logo.svg' });
    assert.match(html, /<img class="logo" src="logo\.svg" data-start="0"/);
    assert.match(html, /<img class="big-logo" src="logo\.svg"/);
});

test('nút CTA: thiếu brief.cta.label thì lấy brand.cta_label, rồi brand.host', async () => {
    const a = await build('tips', { cta: { url: 'https://tiemhoa.vn' }, brand: { name: 'Tiệm Hoa', host: 'tiemhoa.vn', cta_label: 'tiemhoa.vn/dat-hoa' } });
    assert.match(a.html, /<div class="pill">tiemhoa\.vn\/dat-hoa<\/div>/);
    const b = await build('tips', { cta: { url: 'https://tiemhoa.vn' }, brand: { name: 'Tiệm Hoa', host: 'tiemhoa.vn' } });
    assert.match(b.html, /<div class="pill">tiemhoa\.vn<\/div>/);
});

test('không còn linh vật: brand cũ có mascot "tia" cũng không vẽ', async () => {
    const old = await build('project-showcase', { brand: { mascot: 'tia', colors: { accent: '#14B8A6' } } });
    assert.doesNotMatch(old.html, /id="tia"/);
    assert.ok(!old.sfx.some((x) => x.name === 'zap'));
});

test('chat-skit: avatar người dẫn là chữ cái đầu tên brand', async () => {
    const { html } = await build('chat-skit', { brand: { name: 'Tiệm Hoa' } });
    assert.match(html, /from-host/);
    assert.match(html, />T<\/text>/);
    const old = await build('chat-skit', { brand: { name: 'Tiệm Hoa', mascot: 'tia' } });
    assert.match(old.html, />T<\/text>/);
    assert.doesNotMatch(old.html, /M36 10 L20 36/);
});

test('before-after: nhãn trung tính, đổi được qua brief.labels', async () => {
    const a = await build('before-after');
    assert.match(a.html, /TRƯỚC ĐÂY/);
    assert.match(a.html, /BÂY GIỜ/);
    const b = await build('before-after', { labels: { after: 'SAU KHI DÙNG APP' } });
    assert.match(b.html, /SAU KHI DÙNG APP/);
});

test('nhãn AI của website: hiện 3 giây đầu khi brief có ai_label', async () => {
    const { html } = await build('quiz-lang');
    assert.match(html, /class="ai-label"[^>]*data-start="0" data-duration="3\.00">Có sử dụng AI</);
    const plain = await build('tips');
    assert.doesNotMatch(plain.html, /class="ai-label"/);
});

test('quiz-lang: hiện đủ phương án, cảnh đáp án tô xanh đúng phương án', async () => {
    const { html } = await build('quiz-lang');
    for (const option of ['go', 'goes', 'going', 'gone']) assert.match(html, new RegExp(`<span>${option}</span>`));
    assert.match(html, /class="ql-opt o1 good /);
});

test('vocab: mỗi cảnh word một thẻ từ theo thứ tự, phụ đề không còn dấu [[ ]]', async () => {
    const { html } = await build('vocab');
    assert.match(html, /<div class="vc-word">impressive<\/div>[\s\S]*<div class="vc-word">outstanding<\/div>/);
    assert.match(html, /<div class="vc-no">1\/2<\/div>/);
    assert.match(html, /Your presentation was impressive\./);
    assert.doesNotMatch(html, /\[\[|\]\]/);
});

test('translate: cảnh ask không lộ đáp án, cảnh solution hiện câu đáp án', async () => {
    const { html } = await build('translate');
    const ask = html.match(/<div class="scene ask"[\s\S]*?<\/div>\n {2}<\/div>/)[0];
    assert.match(ask, /DỊCH SANG TIẾNG ANH/);
    assert.doesNotMatch(ask, /call you back/);
    assert.match(html, /<div class="tr-en">I&#39;m busy right now\. I&#39;ll call you back later\.<\/div>|<div class="tr-en">I'm busy right now\. I'll call you back later\.<\/div>/);
});

test('dialogue: câu cũ giữ trong khung, nhân vật A / B hai phía', async () => {
    const { html } = await build('dialogue');
    assert.match(html, /class="ln-row from-a new"/);
    assert.match(html, /class="ln-row from-b new"/);
    assert.match(html, /Hôm nay của bạn thế nào\?/);
});

test('quiz-lang: cảnh đáp án nêu vì sao phương án dễ nhầm sai', async () => {
    const { html } = await build('quiz-lang');
    assert.match(html, /class="ql-opt o0 {2}bad trap"/);
    assert.match(html, /<div class="ql-trap">✗ A\. go: Go chỉ dùng với I, you, we, they\.<\/div>/);
});

test('pronounce: mỗi cảnh sound một thẻ từ có phiên âm và nhãn âm đang luyện', async () => {
    const { html } = await build('pronounce');
    assert.match(html, /<div class="pr-focus">Âm cuối \/l\/<\/div>/);
    assert.match(html, /<div class="pr-word">school<\/div>[\s\S]*<div class="pr-ipa">\/skuːl\/<\/div>[\s\S]*<div class="pr-word">feel<\/div>/);
});
