// Replaces this repository's files with a copy of the official extension and
// puts the "no longer maintained" notice on top of every README.
// Usage: node mirror/sync.js <folder with a checkout of the official repository>
const fs = require('fs');
const path = require('path');

const OFFICIAL = 'https://github.com/yummyanime/yummy-lampa-plugin';
const ROOT = path.join(__dirname, '..');
// Belongs to this repository and is never taken from the official one.
const OWN = ['.git', '.github', 'mirror', 'status'];

const NOTICES = {
    en: [
        '**This repository is no longer maintained.** It is only a copy of the official extension, refreshed about every two weeks.',
        `The current official YummyAnime extension for Lampa: **${OFFICIAL}**`
    ],
    ru: [
        '**Этот репозиторий больше не поддерживается.** Здесь только копия официального расширения, она обновляется примерно раз в две недели.',
        `Актуальное официальное расширение YummyAnime для Lampa: **${OFFICIAL}**`
    ],
    uk: [
        '**Цей репозиторій більше не підтримується.** Тут лише копія офіційного розширення, вона оновлюється приблизно раз на два тижні.',
        `Актуальне офіційне розширення YummyAnime для Lampa: **${OFFICIAL}**`
    ]
};

const READMES = {
    'README.md': ['en', 'ru', 'uk'],
    'docs/README.en.md': ['en'],
    'docs/README.ru.md': ['ru'],
    'docs/README.uk.md': ['uk']
};

function withNotice(text, languages) {
    const notice = languages
        .map((language) => NOTICES[language].map((line) => `> ${line}`).join('<br>\n'))
        .join('\n>\n');
    const heading = text.match(/^# .*$/m);
    if (!heading) return `${notice}\n\n${text}`;
    const end = heading.index + heading[0].length;
    return `${text.slice(0, end)}\n\n${notice}${text.slice(end)}`;
}

function main() {
    const source = process.argv[2] && path.resolve(process.argv[2]);
    // Checked before anything is deleted.
    ['README.md', 'LICENSE', 'index.js', 'stable/index.js', 'dist/index.js', 'stable.json'].forEach((file) => {
        if (!source || !fs.existsSync(path.join(source, file))) throw new Error(`Not a checkout of the official repository: no ${file}`);
    });

    fs.readdirSync(ROOT).filter((name) => !OWN.includes(name)).forEach((name) => {
        fs.rmSync(path.join(ROOT, name), {recursive: true, force: true});
    });
    fs.readdirSync(source).filter((name) => !OWN.includes(name)).forEach((name) => {
        fs.cpSync(path.join(source, name), path.join(ROOT, name), {recursive: true});
    });

    Object.keys(READMES).forEach((file) => {
        const target = path.join(ROOT, file);
        if (!fs.existsSync(target)) return;
        fs.writeFileSync(target, withNotice(fs.readFileSync(target, 'utf8').replace(/^\uFEFF/, ''), READMES[file]));
    });
    console.log(`Copied version ${JSON.parse(fs.readFileSync(path.join(ROOT, 'stable.json'), 'utf8')).version}`);
}

main();
