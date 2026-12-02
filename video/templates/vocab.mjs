// Từ vựng (ngành học ngoại ngữ): mỗi cảnh "word" là một thẻ từ: từ to, phiên âm, nghĩa tiếng Việt, câu ví dụ kèm dịch.
// Từ / ví dụ lấy từ script.vocab.words theo thứ tự cảnh "word" (luật đã so với brief.facts.vocab). Lời thoại đọc từ và câu
// ví dụ bằng giọng ngoại ngữ (đoạn [[…]], scripts/tts.py). Chỉ chữ, không ảnh.
import { ctaScene, esc, hookScene, pointScene, words } from './base.mjs';

const r = (n) => Math.round(n * 1000) / 1000;

export const css = `
.vc-title { position: absolute; left: 72px; right: 180px; top: 250px; font-size: 58px; line-height: 1.15; font-weight: 700; }
.vc-title .w { display: inline-block; }
.vc-card { position: absolute; left: 72px; right: 180px; top: 440px; padding: 48px 44px 44px; border-radius: 40px; background: rgba(255,255,255,.07); border: 4px solid rgba(255,255,255,.16); display: flex; flex-direction: column; gap: 22px; }
.vc-no { position: absolute; right: -26px; top: -34px; min-width: 96px; height: 96px; padding: 0 20px; border-radius: 30px; background: var(--accent); color: var(--on-accent); font-size: 48px; font-weight: 700; display: flex; align-items: center; justify-content: center; box-shadow: 0 16px 32px rgba(0,0,0,.35); }
.vc-word { font-size: 120px; line-height: 1.05; font-weight: 700; letter-spacing: -0.02em; color: var(--accent-text); word-break: break-word; }
.vc-ipa { font-size: 46px; color: var(--muted); }
.vc-mean { font-size: 56px; line-height: 1.2; font-weight: 700; }
.vc-ex { margin-top: 18px; padding: 28px 30px; border-radius: 28px; background: rgba(var(--accent-rgb),.14); border-left: 10px solid var(--accent); display: flex; flex-direction: column; gap: 12px; }
.vc-ex .en { font-size: 44px; line-height: 1.3; font-weight: 600; font-style: italic; }
.vc-ex .vi { font-size: 36px; line-height: 1.3; color: var(--muted); }
`;

export function renderScene(scene, t, ctx) {
    if (scene.type === 'hook') return hookScene(scene, t, ctx);
    if (scene.type === 'cta') return ctaScene(scene, t, ctx);
    if (scene.type !== 'word') return pointScene({ ...scene, image: null }, t, ctx);

    const list = ctx.script?.vocab?.words ?? [];
    const k = ctx.script.scenes.slice(0, t.index).filter((s) => s.type === 'word').length;
    const w = list[k] ?? { word: '', meaning: '' };
    const id = `s${t.index}`;
    const html = `
  <div class="scene word" id="${id}" data-start="${r(t.start)}" data-duration="${r(t.dur)}">
    <div class="vc-title">${words(scene.title)}</div>
    <div class="vc-card">
      ${list.length > 1 ? `<div class="vc-no">${k + 1}/${list.length}</div>` : ''}
      <div class="vc-word">${esc(w.word)}</div>
      ${w.ipa ? `<div class="vc-ipa">${esc(w.ipa)}</div>` : ''}
      <div class="vc-mean">${esc(w.meaning)}</div>
      ${w.example_en ? `<div class="vc-ex"><div class="en">${esc(w.example_en)}</div>${w.example_vi ? `<div class="vi">${esc(w.example_vi)}</div>` : ''}</div>` : ''}
    </div>
  </div>`;
    const tweens = [
        `tl.from("#${id} .vc-title .w", { opacity: 0, y: 40, duration: 0.4, stagger: 0.05, ease: "power3.out" }, ${r(t.start)});`,
        `tl.from("#${id} .vc-card", { opacity: 0, y: 80, scale: 0.94, duration: 0.45, ease: "power3.out" }, ${r(t.start + 0.15)});`,
        `tl.from("#${id} .vc-word", { opacity: 0, scale: 1.3, duration: 0.35, ease: "back.out(2)", transformOrigin: "0% 50%" }, ${r(t.start + 0.4)});`,
        `tl.from("#${id} .vc-ipa, #${id} .vc-mean", { opacity: 0, x: -40, duration: 0.35, stagger: 0.12, ease: "power3.out" }, ${r(t.start + 0.7)});`,
    ];
    if (list.length > 1) tweens.push(`tl.from("#${id} .vc-no", { opacity: 0, scale: 0.4, duration: 0.3, ease: "back.out(2.5)" }, ${r(t.start + 0.3)});`);
    // Câu ví dụ hiện khoảng giữa lời thoại (lúc đọc tới ví dụ)
    if (w.example_en) tweens.push(`tl.from("#${id} .vc-ex", { opacity: 0, y: 40, duration: 0.4, ease: "power3.out" }, ${r(t.start + t.voiceAt + Math.max(1, t.voice * 0.45))});`);
    return { html, tweens, sfx: [{ name: 'pop', at: t.start + 0.42, volume: 0.3 }] };
}
