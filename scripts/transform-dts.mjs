#!/usr/bin/env node
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(new URL('..', import.meta.url).pathname);

const TARGET_DIRS = [
    'packages/visuals/dist',
    'packages/components/dist',
    'packages/application/dist',
    'packages/statistics/dist',
    'packages/flow/dist',
    'packages/ai/dist'
];

function walk(directory) {
    const files = [];

    try {
        statSync(directory);
    } catch {
        return files;
    }

    for (const entry of readdirSync(directory, {withFileTypes: true})) {
        const path = join(directory, entry.name);

        if (entry.isDirectory()) {
            files.push(...walk(path));
        } else if (entry.isFile() && path.endsWith('.vue.d.ts')) {
            files.push(path);
        }
    }

    return files;
}

function findBalancedSemicolon(text, start) {
    let depth = 0;

    for (let i = start; i < text.length; i++) {
        const character = text[i];
        const previous = text[i - 1];

        if (character === '<' || character === '{' || character === '(' || character === '[') {
            depth++;
        } else if (character === '>' && previous !== '=' && previous !== '-') {
            depth--;
        } else if (character === '}' || character === ')' || character === ']') {
            depth--;
        } else if (character === ';' && depth === 0) {
            return i;
        }
    }

    return -1;
}

function transform(source) {
    if (!source.includes('typeof __VLS_export')) {
        return source;
    }

    const declaration = /^declare const __VLS_export:\s*/m.exec(source);

    if (!declaration) {
        return source;
    }

    const bodyStart = declaration.index + declaration[0].length;
    const bodyEnd = findBalancedSemicolon(source, bodyStart);

    if (bodyEnd === -1) {
        return source;
    }

    const body = source.slice(bodyStart, bodyEnd).trim();
    let declarationEnd = bodyEnd + 1;

    if (source[declarationEnd] === '\n') {
        declarationEnd++;
    }

    const withoutExport = source.slice(0, declaration.index) + source.slice(declarationEnd);
    const defaultPattern = /declare const _default: typeof __VLS_export;/;

    if (!defaultPattern.test(withoutExport)) {
        return source;
    }

    return withoutExport.replace(defaultPattern, `declare const _default: ${body};`);
}

let scanned = 0;
let transformed = 0;

for (const directory of TARGET_DIRS) {
    for (const file of walk(join(ROOT, directory))) {
        scanned++;

        const source = readFileSync(file, 'utf8');
        const result = transform(source);

        if (result !== source) {
            writeFileSync(file, result, 'utf8');
            transformed++;
        }
    }
}

console.log(`[transform-dts] scanned ${scanned} file(s), transformed ${transformed}`);
