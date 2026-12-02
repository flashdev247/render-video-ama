// Dựng composition HTML (HyperFrames) từ kịch bản + mốc thời gian giọng đọc. Tách khỏi scripts/render.mjs để test
// được bố cục theo brand mà không cần edge-tts / ffmpeg / Chrome.
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { initial, speakerOf, theme as makeTheme } from './brand.mjs';
import { hasMarks, segments } from './bilingual.mjs';
import { captions, chrome, documentHtml, transitions } from '../templates/base.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const AI_LABEL_CSS = 'position:absolute;left:72px;top:226px;z-index:4;padding:8px 22px;border-radius:14px;background:rgba(15,23,42,.72);color:#F8FAFC;font-size:30px;font-weight:600;letter-spacing:.02em;';

/** Lớp nhãn AI (chữ, không theo màu brand) hiện từ 0 tới `until` giây. */
export function aiLabel(text, until = 3) {
    const esc = (v) => v.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
    return { html: `\n  <div class="ai-label" style="${AI_LABEL_CSS}" data-start="0" data-duration="${until.toFixed(2)}">${esc(text)}</div>`, tweens: [] };
}

/** Nạp module mẫu video (templates/<template>.mjs). */
export function loadTemplate(name) {
    return import(join(ROOT, 'templates', `${name}.mjs`));
}

/** Nhân vật mẫu dialogue: a đọc giọng foreign, b đọc foreign_2. */
const DIALOGUE_VOICE = { a: 'foreign', b: 'foreign_2' };

/**
 * Giọng đọc từng cảnh cho scripts/tts.py: cảnh "msg" theo speaker (host / khach, "tia" = host) lấy brand.voices;
 * cảnh khác null (= giọng chính). Giọng chính = brand.voices.host nếu brand chọn rõ, không thì script.voice.
 * segments: cảnh có đoạn [[…]] (song ngữ) tách thành [{ text, voice }] (đoạn ngoại ngữ đọc brand.voices.foreign, nhân vật b
 * của mẫu dialogue đọc foreign_2); cảnh không có [[ ]] là null (tts.py đọc nguyên chuỗi như cũ).
 */
export function sceneVoices(script, brand) {
    const voice = brand.narrator ?? script.voice;
    const voices = script.scenes.map((s) => (s.speaker && !DIALOGUE_VOICE[s.speaker] ? brand.voices[speakerOf(s.speaker)] ?? null : null));
    const segmentsOf = (s, i) => {
        if (!hasMarks(s.voiceover)) return null;
        const foreign = brand.voices[DIALOGUE_VOICE[s.speaker] ?? 'foreign'];
        return segments(s.voiceover).map((seg) => ({ text: seg.text, voice: seg.foreign ? foreign : voices[i] ?? voice }));
    };
    return { voice, voices, segments: script.scenes.map(segmentsOf) };
}

/**
 * @param {object} p
 * @param {object} p.script kịch bản
 * @param {object|null} p.brief brief
 * @param {object} p.brand lib/brand.mjs → resolveBrand(brief)
 * @param {Array} p.timings [{ index, start, dur, voice, voiceAt, words }]
 * @param {Array<{file: string}>} p.voiceFiles file giọng từng cảnh (trong thư mục work)
 * @param {Map} [p.images] src → { file, width, height }
 * @param {object|null} [p.tour] mẫu site-tour: { file, height, points }
 * @param {string|null} [p.logoFile] logo đã tải vào work (null = hiện tên brand dạng chữ)
 * @returns {Promise<{html: string, sfx: Array<{name: string, at: number, volume: number}>, duration: number}>}
 */
export async function compose({ script, brief, brand, timings, voiceFiles, images = new Map(), tour = null, logoFile = null }) {
    const template = await loadTemplate(script.template);
    const theme = makeTheme(brand);
    const last = timings.at(-1);
    const duration = Math.round((last.start + last.dur) * 100) / 100;
    const logo = { file: logoFile, name: brand.name };

    const ctx = {
        brief,
        script,
        tour,
        brand,
        theme,
        logo,
        initial: initial(brand.name),
        image: (src) => {
            const img = images.get(src);
            if (!img) throw new Error(`Thiếu ảnh ${src}`);
            return img;
        },
    };
    const trans = transitions(timings, (t) => template.continuous?.(script.scenes[t.index - 1], script.scenes[t.index]) ?? false);
    const parts = [chrome(duration, last.start, timings, logo)];
    const sfx = [...trans.sfx];
    script.scenes.forEach((scene, i) => {
        const part = template.renderScene(scene, timings[i], ctx);
        parts.push(part);
        sfx.push(...(part.sfx ?? [])); // hiệu ứng riêng của mẫu (vd con dấu "HIỂU LẦM")
    });
    parts.push(trans, captions(timings, theme));
    // Nhãn AI của website (brief.ai_label, vd "Có sử dụng AI"): 3 giây đầu, dưới logo, trong vùng an toàn
    if (brief?.ai_label) parts.push(aiLabel(String(brief.ai_label), Math.min(3, duration)));

    let body = parts.map((p) => p.html).join('');
    body += timings
        .map((t) => `\n  <audio id="voice${t.index}" src="${voiceFiles[t.index].file}" data-start="${(t.start + t.voiceAt).toFixed(2)}" data-duration="${(t.voice + 0.05).toFixed(2)}" data-volume="1"></audio>`)
        .join('');
    // Hiệu ứng âm thanh (whoosh chuyển cảnh, ting / ding của từng mẫu…)
    const used = sfx.filter((x) => x.at >= 0 && x.at < duration - 0.1);
    body += used
        .map((x, i) => `\n  <audio id="sfx${i}" src="sfx/${x.name}.mp3" data-start="${x.at.toFixed(2)}" data-duration="${Math.min(1.2, duration - x.at).toFixed(2)}" data-volume="${x.volume}"></audio>`)
        .join('');

    const html = documentHtml({
        duration,
        css: template.css ?? '',
        rootClass: script.template,
        body,
        tweens: parts.flatMap((p) => p.tweens),
        theme,
        font: brand.font,
    });
    return { html, sfx: used, duration };
}
