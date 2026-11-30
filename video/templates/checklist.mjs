// Danh sách cần ôn (chủ đề ưu tiên của website): mỗi Unit / chủ điểm ngữ pháp một cảnh, ô tick xanh hiện dần.
// Chỉ chữ, không ảnh (brief.images rỗng).
import { ctaScene, hookScene, pointScene } from './base.mjs';

export const css = `
.checklist .point .title { font-size: 76px; }
.ck-box { display: inline-flex; align-self: flex-start; align-items: center; justify-content: center; width: 96px; height: 96px; border-radius: 24px; border: 7px solid var(--accent); }
.ck-box svg { opacity: 0; }
`;

const CHECK = '<svg viewBox="0 0 24 24" width="64" height="64"><path d="M5 12.5 L10 17.5 L19 7" fill="none" stroke="#22C55E" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export function renderScene(scene, t, ctx) {
    if (scene.type === 'hook') return hookScene(scene, t, ctx);
    if (scene.type === 'cta') return ctaScene(scene, t, ctx);
    const id = `s${t.index}`;
    const p = pointScene({ ...scene, image: null }, t, ctx, { lead: `<div class="ck-box">${CHECK}</div>` });
    p.tweens.push(`tl.fromTo("#${id} .ck-box svg", { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: 0.35, ease: "back.out(3)" }, ${t.start + t.voiceAt + Math.max(0.4, t.voice - 0.4)});`);
    p.sfx = [{ name: 'ding', at: t.start + t.voiceAt + Math.max(0.4, t.voice - 0.4), volume: 0.25 }];
    return p;
}
