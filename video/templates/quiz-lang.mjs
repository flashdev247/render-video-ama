// Câu hỏi luyện tập (chủ đề ưu tiên của website): cảnh "question" hiện đề + 2–4 phương án (A–D), đếm ngược trong
// khoảng "hold"; cảnh "reveal" tô xanh đáp án đúng, làm mờ phương án khác và hiện giải thích ngắn. Đề, phương án, đáp án
// lấy nguyên văn từ script.quiz_lang (luật đã so với brief). Có quiz_lang.trap thì cảnh "reveal" viền đỏ phương án dễ
// nhầm và hiện vì sao nó sai. Chỉ chữ, không ảnh.
import { ctaScene, esc, hookScene, words } from './base.mjs';

const r = (n) => Math.round(n * 1000) / 1000;

export const css = `
.ql-title { position: absolute; left: 72px; right: 180px; top: 250px; font-size: 60px; line-height: 1.15; font-weight: 700; }
.ql-title .w { display: inline-block; }
.ql-stem { position: absolute; left: 72px; right: 180px; top: 420px; font-size: 50px; line-height: 1.3; font-weight: 600; padding: 28px 32px; border-radius: 28px; background: rgba(255,255,255,.07); border: 4px solid rgba(255,255,255,.16); }
.ql-opts { position: absolute; left: 72px; right: 180px; top: 760px; display: flex; flex-direction: column; gap: 26px; }
.ql-opt { display: flex; align-items: center; gap: 26px; padding: 22px 28px; border-radius: 24px; background: rgba(255,255,255,.06); border: 4px solid rgba(255,255,255,.14); font-size: 44px; line-height: 1.2; font-weight: 600; }
.ql-opt b { flex: none; width: 78px; height: 78px; border-radius: 22px; background: var(--accent); color: var(--on-accent); display: flex; align-items: center; justify-content: center; font-size: 46px; }
.ql-opt.good { border-color: #22C55E; background: rgba(34,197,94,.16); }
.ql-opt.good b { background: #16A34A; color: #fff; }
.ql-why { position: absolute; left: 72px; right: 180px; top: 1330px; font-size: 40px; line-height: 1.3; color: var(--muted); }
/* Cảnh đáp án: đề, phương án, giải thích xếp thành một cột (không chồng nhau dù có 4 phương án và dòng bẫy) */
.ql-flow { position: absolute; left: 72px; right: 180px; top: 400px; display: flex; flex-direction: column; gap: 22px; }
.ql-flow .ql-stem, .ql-flow .ql-opts, .ql-flow .ql-why, .ql-flow .ql-trap { position: static; }
.ql-flow .ql-stem { font-size: 42px; padding: 20px 28px; }
.ql-flow .ql-opts { gap: 16px; }
.ql-flow .ql-opt { padding: 12px 24px; font-size: 38px; }
.ql-flow .ql-opt b { width: 64px; height: 64px; font-size: 38px; border-radius: 18px; }
.ql-flow .ql-why { font-size: 38px; }
.ql-trap { font-size: 34px; line-height: 1.3; color: #FCA5A5; }
.ql-opt.trap { border-color: #F87171; }
.ql-count { position: absolute; right: 200px; top: 250px; width: 140px; height: 140px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font-size: 86px; font-weight: 700; display: flex; align-items: center; justify-content: center; opacity: 0; z-index: 3; }
.ql-count span { position: absolute; opacity: 0; }
`;

const LETTERS = ['A', 'B', 'C', 'D'];

function options(quiz, revealed) {
    return `<div class="ql-opts">${quiz.options.map((o, i) => {
        const good = revealed && o === quiz.answer;
        const trap = revealed && quiz.trap?.option === o;
        return `<div class="ql-opt o${i} ${good ? 'good' : ''} ${revealed && !good ? 'bad' : ''} ${trap ? 'trap' : ''}"><b>${LETTERS[i]}</b><span>${esc(o)}</span></div>`;
    }).join('')}</div>`;
}

/** Dòng "vì sao phương án dễ nhầm sai" (quiz_lang.trap). */
function trapHtml(quiz) {
    if (!quiz.trap) return '';
    const i = quiz.options.indexOf(quiz.trap.option);
    return `<div class="ql-trap">✗ ${i >= 0 ? `${LETTERS[i]}. ` : ''}${esc(quiz.trap.option)}: ${esc(quiz.trap.why)}</div>`;
}

export function renderScene(scene, t, ctx) {
    if (scene.type === 'hook') return hookScene(scene, t, ctx);
    if (scene.type === 'cta') return ctaScene(scene, t, ctx);

    const quiz = ctx.script?.quiz_lang ?? { stem: '', options: ['A', 'B'], answer: 'A', explanation: '' };
    const id = `s${t.index}`;
    const reveal = scene.type === 'reveal';
    const html = `
  <div class="scene ${scene.type}" id="${id}" data-start="${r(t.start)}" data-duration="${r(t.dur)}">
    <div class="ql-title">${words(scene.title)}</div>
    ${reveal
        ? `<div class="ql-flow"><div class="ql-stem">${esc(quiz.stem)}</div>${options(quiz, true)}<div class="ql-why">${esc(quiz.explanation)}</div>${trapHtml(quiz)}</div>`
        : `<div class="ql-stem">${esc(quiz.stem)}</div>${options(quiz, false)}<div class="ql-count"><span>3</span><span>2</span><span>1</span></div>`}
  </div>`;

    const tweens = [`tl.from("#${id} .ql-title .w", { opacity: 0, y: 40, duration: 0.4, stagger: 0.05, ease: "power3.out" }, ${r(t.start)});`];
    const sfx = [];
    if (!reveal) {
        tweens.push(`tl.from("#${id} .ql-stem", { opacity: 0, y: 30, duration: 0.4, ease: "power3.out" }, ${r(t.start + 0.2)});`);
        tweens.push(`tl.from("#${id} .ql-opt", { opacity: 0, x: -80, duration: 0.35, stagger: 0.12, ease: "back.out(1.6)" }, ${r(t.start + 0.45)});`);
        // Đếm ngược trong khoảng "hold" sau lời thoại (render.mjs đã cộng hold vào thời lượng cảnh)
        const hold = Math.max(1.5, scene.hold ?? 3);
        const from = t.start + t.voiceAt + t.voice + 0.1;
        const step = hold / 3;
        tweens.push(`tl.to("#${id} .ql-count", { opacity: 1, duration: 0.2 }, ${r(from)});`);
        [0, 1, 2].forEach((i) => {
            const at = from + i * step;
            tweens.push(`tl.fromTo("#${id} .ql-count span:nth-child(${i + 1})", { opacity: 1, scale: 1.6 }, { scale: 1, duration: 0.3, ease: "back.out(2)", immediateRender: false }, ${r(at)});`);
            tweens.push(`tl.to("#${id} .ql-count span:nth-child(${i + 1})", { opacity: 0, duration: 0.1 }, ${r(at + step - 0.1)});`);
            sfx.push({ name: 'tick', at, volume: 0.45 });
        });
    } else {
        tweens.push(
            `tl.to("#${id} .ql-opt.bad", { opacity: 0.35, duration: 0.4, ease: "power2.out" }, ${r(t.start + 0.3)});`,
            `tl.fromTo("#${id} .ql-opt.good", { scale: 1 }, { scale: 1.04, boxShadow: "0 0 50px rgba(34,197,94,.5)", duration: 0.4, ease: "back.out(2)" }, ${r(t.start + 0.3)});`,
            `tl.from("#${id} .ql-why", { opacity: 0, y: 30, duration: 0.4, ease: "power3.out" }, ${r(t.start + 0.7)});`,
        );
        // Phương án dễ nhầm: hiện lý do sai khoảng giữa lời thoại
        if (quiz.trap) tweens.push(`tl.from("#${id} .ql-trap", { opacity: 0, y: 30, duration: 0.4, ease: "power3.out" }, ${r(t.start + t.voiceAt + Math.max(1.2, t.voice * 0.5))});`);
        sfx.push({ name: 'ding', at: t.start + 0.5, volume: 0.32 });
    }
    return { html, tweens, sfx };
}
