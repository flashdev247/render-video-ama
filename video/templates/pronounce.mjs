// Phát âm (ngành học ngoại ngữ): mỗi cảnh "sound" là một thẻ từ: nhãn âm đang luyện (pronounce.focus), từ to, phiên âm IPA
// to với vạch sóng âm chạy theo lời đọc, mẹo đặt lưỡi / môi ngắn. Từ lấy từ script.pronounce.words theo thứ tự cảnh
// "sound" (luật đã so với brief.facts.pronounce); lời thoại đọc từ bằng giọng ngoại ngữ ([[…]]). Chỉ chữ, không ảnh.
import { ctaScene, esc, hookScene, pointScene, words } from './base.mjs';

const r = (n) => Math.round(n * 1000) / 1000;

export const css = `
.pr-title { position: absolute; left: 72px; right: 180px; top: 250px; font-size: 58px; line-height: 1.15; font-weight: 700; }
.pr-title .w { display: inline-block; }
.pr-focus { position: absolute; left: 72px; top: 420px; padding: 10px 26px; border-radius: 16px; background: var(--accent); color: var(--on-accent); font-size: 36px; font-weight: 700; }
.pr-card { position: absolute; left: 72px; right: 180px; top: 520px; padding: 50px 44px; border-radius: 40px; background: rgba(255,255,255,.07); border: 4px solid rgba(255,255,255,.16); display: flex; flex-direction: column; align-items: center; gap: 26px; text-align: center; }
.pr-no { position: absolute; right: -26px; top: -34px; min-width: 96px; height: 96px; padding: 0 20px; border-radius: 30px; background: var(--accent); color: var(--on-accent); font-size: 48px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
.pr-word { font-size: 130px; line-height: 1.05; font-weight: 700; color: var(--accent-text); word-break: break-word; }
.pr-ipa { font-size: 76px; line-height: 1.1; font-weight: 600; }
.pr-wave { display: flex; gap: 14px; align-items: center; height: 120px; }
.pr-wave i { display: block; width: 18px; height: 30px; border-radius: 9px; background: var(--accent); transform-origin: 50% 50%; }
.pr-tip { font-size: 40px; line-height: 1.3; color: var(--muted); }
`;

const BARS = 9;

export function renderScene(scene, t, ctx) {
    if (scene.type === 'hook') return hookScene(scene, t, ctx);
    if (scene.type === 'cta') return ctaScene(scene, t, ctx);
    if (scene.type !== 'sound') return pointScene({ ...scene, image: null }, t, ctx);

    const p = ctx.script?.pronounce ?? { words: [] };
    const list = p.words ?? [];
    const k = ctx.script.scenes.slice(0, t.index).filter((s) => s.type === 'sound').length;
    const w = list[k] ?? { word: '', ipa: '' };
    const id = `s${t.index}`;
    const html = `
  <div class="scene sound" id="${id}" data-start="${r(t.start)}" data-duration="${r(t.dur)}">
    <div class="pr-title">${words(scene.title)}</div>
    ${p.focus ? `<div class="pr-focus">${esc(p.focus)}</div>` : ''}
    <div class="pr-card">
      ${list.length > 1 ? `<div class="pr-no">${k + 1}/${list.length}</div>` : ''}
      <div class="pr-word">${esc(w.word)}</div>
      <div class="pr-ipa">${esc(w.ipa)}</div>
      <div class="pr-wave">${'<i></i>'.repeat(BARS)}</div>
      ${w.tip ? `<div class="pr-tip">${esc(w.tip)}</div>` : ''}
    </div>
  </div>`;
    const talk = t.start + t.voiceAt;
    const tweens = [
        `tl.from("#${id} .pr-title .w", { opacity: 0, y: 40, duration: 0.4, stagger: 0.05, ease: "power3.out" }, ${r(t.start)});`,
        `tl.from("#${id} .pr-card", { opacity: 0, y: 80, scale: 0.94, duration: 0.45, ease: "power3.out" }, ${r(t.start + 0.15)});`,
        `tl.from("#${id} .pr-word", { opacity: 0, scale: 1.3, duration: 0.35, ease: "back.out(2)" }, ${r(t.start + 0.4)});`,
        `tl.from("#${id} .pr-ipa", { opacity: 0, y: 30, duration: 0.35, ease: "power3.out" }, ${r(t.start + 0.65)});`,
        // Sóng âm nhấp nhô trong lúc đọc
        `tl.fromTo("#${id} .pr-wave i", { scaleY: 1 }, { scaleY: 3.2, duration: 0.18, stagger: { each: 0.05, from: "center" }, yoyo: true, repeat: ${Math.max(1, Math.floor(t.voice / 0.36)) * 2 - 1}, ease: "sine.inOut" }, ${r(talk)});`,
    ];
    if (p.focus) tweens.push(`tl.from("#${id} .pr-focus", { opacity: 0, scale: 0.6, duration: 0.3, ease: "back.out(2)" }, ${r(t.start + 0.2)});`);
    if (w.tip) tweens.push(`tl.from("#${id} .pr-tip", { opacity: 0, y: 30, duration: 0.4, ease: "power3.out" }, ${r(talk + Math.max(1, t.voice * 0.4))});`);
    return { html, tweens, sfx: [{ name: 'pop', at: t.start + 0.42, volume: 0.3 }] };
}
