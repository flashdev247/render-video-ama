// Thử dịch (ngành học ngoại ngữ): cảnh "ask" hiện câu tiếng Việt + đồng hồ đếm ngược trong khoảng "hold" để người xem tự
// dịch; cảnh "solution" hiện câu đáp án ngoại ngữ (tô màu nhấn) và ghi chú ngắn. Câu lấy nguyên văn từ script.translate
// (luật đã so với brief.facts.translate). Chỉ chữ, không ảnh.
import { ctaScene, esc, hookScene, pointScene, words } from './base.mjs';

const r = (n) => Math.round(n * 1000) / 1000;

/** Tên ngôn ngữ trên nhãn theo brief.category.foreign_language. */
const LANGUAGE = { en: 'TIẾNG ANH' };

export const css = `
.tr-title { position: absolute; left: 72px; right: 180px; top: 250px; font-size: 60px; line-height: 1.15; font-weight: 700; }
.tr-title .w { display: inline-block; }
.tr-tag { position: absolute; left: 72px; top: 430px; padding: 10px 26px; border-radius: 16px; background: var(--accent); color: var(--on-accent); font-size: 34px; font-weight: 700; letter-spacing: .06em; }
.tr-vi { position: absolute; left: 72px; right: 180px; top: 530px; padding: 40px 40px; border-radius: 36px; background: rgba(255,255,255,.07); border: 4px solid rgba(255,255,255,.16); font-size: 64px; line-height: 1.25; font-weight: 700; }
.solution .tr-vi { font-size: 42px; font-weight: 600; color: var(--muted); padding: 28px 34px; }
.tr-en { position: absolute; left: 72px; right: 180px; top: 860px; padding: 40px 40px; border-radius: 36px; background: rgba(34,197,94,.14); border: 5px solid #4ADE80; font-size: 64px; line-height: 1.25; font-weight: 700; color: var(--accent-text); }
.tr-note { position: absolute; left: 72px; right: 180px; top: 1260px; font-size: 40px; line-height: 1.3; color: var(--muted); }
.tr-count { position: absolute; right: 200px; top: 960px; width: 160px; height: 160px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font-size: 96px; font-weight: 700; display: flex; align-items: center; justify-content: center; opacity: 0; }
.tr-count span { position: absolute; opacity: 0; }
`;

export function renderScene(scene, t, ctx) {
    if (scene.type === 'hook') return hookScene(scene, t, ctx);
    if (scene.type === 'cta') return ctaScene(scene, t, ctx);
    if (scene.type !== 'ask' && scene.type !== 'solution') return pointScene({ ...scene, image: null }, t, ctx);

    const tr = ctx.script?.translate ?? { vi: '', en: '' };
    const id = `s${t.index}`;
    const ask = scene.type === 'ask';
    const lang = LANGUAGE[ctx.brief?.category?.foreign_language] ?? 'NGOẠI NGỮ';
    const html = `
  <div class="scene ${scene.type}" id="${id}" data-start="${r(t.start)}" data-duration="${r(t.dur)}">
    <div class="tr-title">${words(scene.title)}</div>
    <div class="tr-tag">${ask ? `DỊCH SANG ${lang}` : 'ĐÁP ÁN'}</div>
    <div class="tr-vi">${esc(tr.vi)}</div>
    ${ask ? '<div class="tr-count"><span>3</span><span>2</span><span>1</span></div>' : `<div class="tr-en">${esc(tr.en)}</div>${tr.note ? `<div class="tr-note">${esc(tr.note)}</div>` : ''}`}
  </div>`;

    const tweens = [`tl.from("#${id} .tr-title .w", { opacity: 0, y: 40, duration: 0.4, stagger: 0.05, ease: "power3.out" }, ${r(t.start)});`];
    const sfx = [];
    if (ask) {
        tweens.push(
            `tl.from("#${id} .tr-tag", { opacity: 0, scale: 0.6, duration: 0.3, ease: "back.out(2)" }, ${r(t.start + 0.2)});`,
            `tl.from("#${id} .tr-vi", { opacity: 0, y: 50, duration: 0.45, ease: "power3.out" }, ${r(t.start + 0.35)});`,
        );
        // Đếm ngược trong khoảng "hold" sau lời thoại (render.mjs đã cộng hold vào thời lượng cảnh)
        const hold = Math.max(1.5, scene.hold ?? 3);
        const from = t.start + t.voiceAt + t.voice + 0.1;
        const step = hold / 3;
        tweens.push(`tl.to("#${id} .tr-count", { opacity: 1, duration: 0.2 }, ${r(from)});`);
        [0, 1, 2].forEach((i) => {
            const at = from + i * step;
            tweens.push(`tl.fromTo("#${id} .tr-count span:nth-child(${i + 1})", { opacity: 1, scale: 1.6 }, { scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, ${r(at)});`);
            tweens.push(`tl.to("#${id} .tr-count span:nth-child(${i + 1})", { opacity: 0, duration: 0.1 }, ${r(at + step - 0.1)});`);
            sfx.push({ name: 'tick', at, volume: 0.45 });
        });
    } else {
        tweens.push(
            `tl.from("#${id} .tr-en", { opacity: 0, scale: 0.85, duration: 0.45, ease: "back.out(2)" }, ${r(t.start + 0.3)});`,
            `tl.to("#${id} .tr-en", { boxShadow: "0 0 50px rgba(34,197,94,.45)", duration: 0.4, ease: "power2.out" }, ${r(t.start + 0.6)});`,
        );
        if (tr.note) tweens.push(`tl.from("#${id} .tr-note", { opacity: 0, y: 30, duration: 0.4, ease: "power3.out" }, ${r(t.start + 0.9)});`);
        sfx.push({ name: 'ding', at: t.start + 0.4, volume: 0.32 });
    }
    return { html, tweens, sfx };
}
