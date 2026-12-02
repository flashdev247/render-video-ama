// prompts/kich-ban.md (phần chung) + prompts/mau/<template>.md (hướng dẫn từng mẫu) là template: Laravel ghép phần chung với
// đúng mẫu của video rồi thay các placeholder bằng hồ sơ brand trước khi gửi cho AI.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const prompt = readFileSync(new URL('../prompts/kich-ban.md', import.meta.url), 'utf8');
const guides = Object.fromEntries(
    readdirSync(new URL('../prompts/mau/', import.meta.url))
        .filter((f) => f.endsWith('.md'))
        .map((f) => [f.replace(/\.md$/, ''), readFileSync(new URL(`../prompts/mau/${f}`, import.meta.url), 'utf8')]),
);
const templates = readdirSync(new URL('../templates/', import.meta.url))
    .filter((f) => f.endsWith('.mjs') && f !== 'base.mjs')
    .map((f) => f.replace(/\.mjs$/, ''));
export const PLACEHOLDERS = ['BRAND_NAME', 'BRAND_HOST', 'BRAND_HASHTAG', 'CTA_SPOKEN', 'AUDIENCE', 'CITY_COUNTRY'];

test('prompt chung có đủ placeholder brand', () => {
    for (const name of PLACEHOLDERS) assert.ok(prompt.includes(`{{${name}}}`), `thiếu {{${name}}}`);
});

test('prompt chỉ dùng placeholder đã biết (cả hướng dẫn từng mẫu)', () => {
    for (const [name, text] of [['kich-ban', prompt], ...Object.entries(guides)]) {
        const used = [...text.matchAll(/\{\{\s*([A-Z_]+)\s*\}\}/g)].map((m) => m[1]);
        for (const p of used) assert.ok(PLACEHOLDERS.includes(p), `${name}: placeholder lạ {{${p}}}`);
    }
});

test('mỗi mẫu dựng có hướng dẫn riêng, không thừa', () => {
    assert.deepEqual(Object.keys(guides).sort(), [...templates].sort());
});

test('prompt chung không mô tả riêng mẫu nào', () => {
    for (const marker of ['site.sections', 'quiz_lang', 'facts.tour.landmarks', 'facts.situation']) {
        assert.doesNotMatch(prompt, new RegExp(marker.replace('.', '\\.')), `kich-ban.md còn ${marker}`);
    }
});

test('tiểu phẩm dùng speaker host (không còn tia)', () => {
    assert.match(guides['chat-skit'], /`host`/);
    for (const text of [prompt, ...Object.values(guides)]) assert.doesNotMatch(text, /`tia`/);
});
