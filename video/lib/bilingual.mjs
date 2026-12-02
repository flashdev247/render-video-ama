// Lời thoại song ngữ: đoạn đặt trong [[…]] đọc bằng giọng ngoại ngữ (brand.voices.foreign), phần còn lại giọng chính.
// Bản PHP tương ứng: VideoScriptValidator::bilingualError() (cùng luật, cùng thông báo lỗi).

const MARK = /\[\[|\]\]/g;

/** Bỏ dấu [[ ]] (phụ đề, SRT, đếm từ, so số liệu). */
export function stripMarks(text) {
    return String(text ?? '').replace(MARK, '');
}

/**
 * Lỗi cú pháp [[ ]] của một chuỗi (null = hợp lệ): phải đi cặp, không lồng nhau, không rỗng.
 * @param {string} text
 * @returns {string|null}
 */
export function bilingualError(text) {
    let open = false;
    let start = 0;
    for (const m of String(text ?? '').matchAll(MARK)) {
        if (m[0] === '[[') {
            if (open) return 'dấu [[ ]] không được lồng nhau';
            open = true;
            start = m.index + 2;
        } else {
            if (!open) return 'thiếu [[ trước ]]';
            if (!String(text).slice(start, m.index).trim()) return 'đoạn [[ ]] rỗng';
            open = false;
        }
    }
    return open ? 'thiếu ]] đóng' : null;
}

export const hasMarks = (text) => /\[\[|\]\]/.test(String(text ?? ''));

/**
 * Tách lời thoại thành các đoạn liên tiếp: [{ text, foreign }]. Bỏ đoạn chỉ có khoảng trắng.
 * Chuỗi không có [[ ]] trả đúng một đoạn tiếng Việt.
 */
export function segments(text) {
    const out = [];
    const parts = String(text ?? '').split(/(\[\[[\s\S]*?\]\])/);
    for (const part of parts) {
        const foreign = part.startsWith('[[') && part.endsWith(']]');
        let value = (foreign ? part.slice(2, -2) : part).trim();
        // Dấu câu đứng đầu đoạn (", nghĩa là…") thuộc về đoạn trước để giọng trước ngắt đúng chỗ
        const lead = value.match(/^[,.;:!?…)\]"'”’\s]+/u)?.[0] ?? '';
        if (lead && out.length) {
            out[out.length - 1].text += lead.trim();
            value = value.slice(lead.length).trim();
        }
        if (value && /[\p{L}\p{N}]/u.test(value)) out.push({ text: value, foreign });
    }
    return out;
}
