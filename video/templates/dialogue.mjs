// Hội thoại ngắn (ngành học ngoại ngữ): hai nhân vật minh họa A / B nói câu ngoại ngữ, mỗi cảnh "line" là một câu: bong bóng
// chữ ngoại ngữ (title) kèm dòng dịch tiếng Việt (body), câu cũ đẩy lên trên như khung chat. Giọng đọc: A = brand.voices
// .foreign, B = brand.voices.foreign_2 (lib/compose.mjs → sceneVoices). Sau hội thoại là cảnh "point" người dẫn giải thích
// cụm đáng nhớ. Câu lấy từ brief.facts.dialogue.lines (luật đã so). Chỉ chữ, không ảnh.
import { ctaScene, esc, hookScene, plain, pointScene, words } from './base.mjs';

const r = (n) => Math.round(n * 1000) / 1000;

export const css = `
.dlg { position: absolute; left: 72px; width: 828px; top: 300px; height: 1060px; border-radius: 36px; background: #F8FAFC; overflow: hidden; box-shadow: 0 40px 80px rgba(0,0,0,.45); color: #0F172A; }
.dlg .dbar { height: 110px; background: #fff; border-bottom: 2px solid #E2E8F0; display: flex; align-items: center; gap: 18px; padding: 0 28px; font-size: 34px; font-weight: 700; }
.dlg .dbar .demo { margin-left: auto; background: #FEF3C7; color: #92400E; font-size: 22px; font-weight: 700; padding: 8px 16px; border-radius: 999px; }
.dlg .list { position: absolute; left: 0; right: 0; top: 110px; bottom: 0; padding: 0 26px 30px; display: flex; flex-direction: column; justify-content: flex-end; gap: 22px; }
.ln-row { display: flex; align-items: flex-end; gap: 14px; }
.ln-row.from-b { flex-direction: row-reverse; }
.ln-av { flex: none; width: 64px; height: 64px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 30px; font-weight: 700; }
.from-a .ln-av { background: #3B82F6; color: #fff; }
.from-b .ln-av { background: var(--accent); color: var(--on-accent); }
.ln-bubble { max-width: 620px; padding: 20px 28px; border-radius: 34px; display: flex; flex-direction: column; gap: 8px; }
.from-a .ln-bubble { background: #E2E8F0; border-bottom-left-radius: 10px; }
.from-b .ln-bubble { background: var(--accent); color: var(--on-accent); border-bottom-right-radius: 10px; }
.ln-bubble .en { font-size: 40px; line-height: 1.28; font-weight: 700; }
.ln-bubble .en .w { display: inline; }
.from-a .ln-bubble .en .hl { color: var(--accent-dark); }
.from-b .ln-bubble .en .hl { text-decoration: underline; text-decoration-thickness: 5px; text-underline-offset: 7px; }
.ln-bubble .vi { font-size: 28px; line-height: 1.3; opacity: .75; }
`;

/** Câu liên tiếp của hội thoại: khung đứng yên, không có dải chuyển cảnh. */
export function continuous(prev, cur) {
    return prev?.type === 'line' && cur?.type === 'line';
}

function row(scene, cls = '') {
    const who = scene.speaker === 'b' ? 'b' : 'a';
    return `<div class="ln-row from-${who} ${cls}"><div class="ln-av">${who.toUpperCase()}</div><div class="ln-bubble"><div class="en">${words(scene.title)}</div>${scene.body ? `<div class="vi">${esc(plain(scene.body))}</div>` : ''}</div></div>`;
}

export function renderScene(scene, t, ctx) {
    if (scene.type === 'hook') return hookScene(scene, t, ctx);
    if (scene.type === 'cta') return ctaScene(scene, t, ctx);
    if (scene.type !== 'line') return pointScene({ ...scene, image: null }, t, ctx);

    const id = `s${t.index}`;
    const history = ctx.script.scenes.slice(0, t.index).filter((s) => s.type === 'line');
    const html = `
  <div class="scene line" id="${id}" data-start="${r(t.start)}" data-duration="${r(t.dur)}">
    <div class="dlg">
      <div class="dbar">Hội thoại mẫu<div class="demo">Tình huống minh họa</div></div>
      <div class="list">${history.map((s) => row(s)).join('')}${row(scene, 'new')}</div>
    </div>
  </div>`;
    const who = scene.speaker === 'b' ? 'b' : 'a';
    const tweens = [
        `tl.from("#${id} .ln-row.new", { height: 0, opacity: 0, duration: 0.2 }, ${r(t.start)});`,
        `tl.from("#${id} .ln-row.new .ln-bubble", { scale: 0.4, opacity: 0, duration: 0.35, ease: "back.out(2.2)", transformOrigin: "${who === 'b' ? '100% 100%' : '0% 100%'}" }, ${r(t.start + 0.1)});`,
    ];
    if (history.length === 0) tweens.unshift(`tl.from("#${id} .dlg", { opacity: 0, y: 120, scale: 0.94, duration: 0.5, ease: "power3.out" }, ${r(t.start)});`);
    return { html, tweens, sfx: [{ name: 'ting', at: t.start + 0.15, volume: 0.3 }] };
}
