// Lỗi hay sai (chủ đề ưu tiên của website): cảnh "wrong" gạch đỏ câu sai, cảnh "right" dấu tick xanh câu đúng.
// Chỉ chữ, không ảnh (brief.images rỗng).
import { ctaScene, hookScene, pointScene } from './base.mjs';

export const css = `
.tag { display: inline-block; align-self: flex-start; padding: 10px 30px; border-radius: 18px; font-size: 56px; font-weight: 700; letter-spacing: .06em; }
.wrong .tag { color: #F87171; background: rgba(220,38,38,.14); border: 6px solid #F87171; }
.right .tag { color: #4ADE80; background: rgba(22,163,74,.14); border: 6px solid #4ADE80; }
.wrong .title { position: relative; }
.wrong .title::before { content: ''; position: absolute; left: -10px; right: -10px; top: 52%; height: 12px; border-radius: 6px; background: #F87171; transform-origin: 0 50%; transform: scaleX(var(--strike, 0)); z-index: 2; }
.wrong .title .hl { color: #FCA5A5; }
.right .title .hl { color: #86EFAC; }
`;

export function renderScene(scene, t, ctx) {
    if (scene.type === 'hook') return hookScene(scene, t, ctx);
    if (scene.type === 'cta') return ctaScene(scene, t, ctx);
    const id = `s${t.index}`;
    if (scene.type === 'wrong' || scene.type === 'right') {
        const wrong = scene.type === 'wrong';
        const p = pointScene({ ...scene, image: null }, t, ctx, { cls: scene.type, lead: `<div class="tag">${wrong ? '✗ HAY SAI' : '✓ ĐÚNG LÀ'}</div>` });
        p.tweens.push(`tl.fromTo("#${id} .tag", { scale: 2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.28, ease: "power4.in" }, ${t.start + 0.4});`);
        if (wrong) p.tweens.push(`tl.fromTo("#${id} .title", { "--strike": 0 }, { "--strike": 1, duration: 0.35, ease: "power2.out" }, ${t.start + 0.8});`);
        p.sfx = [{ name: wrong ? 'hit' : 'ding', at: t.start + 0.66, volume: wrong ? 0.34 : 0.28 }];
        return p;
    }
    return pointScene({ ...scene, image: null }, t, ctx);
}
