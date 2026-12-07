import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { resolveLocale, systemLocale } from './lib/system-locale.mjs';
import { parseCli } from './lib/cli.mjs';
import { nodeScript } from './lib/npm-tooling.mjs';
import { p, readJson, writeJson, parseArgs } from './lib/util.mjs';
import { packInstalled, conflictingPacks, cursorCli, isShellLauncher } from './translate-install.mjs';
import { extensionsDir, findCursorInstalls, readCursorInfo } from './lib/cursor-paths.mjs';

test('macOS detects Grok Build and updated Cursor bundles', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-mac-apps-'));
  try {
    const expected = ['Grok Build.app', 'Cursor.app'].map((bundle) => {
      const installRoot = path.join(home, 'Applications', bundle, 'Contents');
      const appRoot = path.join(installRoot, 'Resources', 'app');
      writeJson(path.join(appRoot, 'package.json'), { name: 'cursor' });
      return { installRoot, appRoot };
    });
    const installs = findCursorInstalls({ platform: 'darwin', env: {}, home });
    assert.deepEqual(installs.filter(({ installRoot }) => installRoot.startsWith(home)), expected);
    const custom = path.join(home, 'Custom', 'Grok Build.app');
    const installRoot = path.join(custom, 'Contents');
    const appRoot = path.join(installRoot, 'Resources', 'app');
    writeJson(path.join(appRoot, 'package.json'), { name: 'cursor' });
    const override = findCursorInstalls({ platform: 'darwin', env: { CURSOR_INSTALL_DIR: custom }, home });
    assert.deepEqual(override[0], { installRoot, appRoot });
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test('extension verification follows the CLI environment directory precedence', () => {
  const original = { VSCODE_EXTENSIONS: process.env.VSCODE_EXTENSIONS, VSCODE_PORTABLE: process.env.VSCODE_PORTABLE };
  try {
    process.env.VSCODE_EXTENSIONS = path.resolve('custom extensions');
    process.env.VSCODE_PORTABLE = path.resolve('portable data');
    assert.equal(extensionsDir('.cursor'), path.resolve('custom extensions'));
    delete process.env.VSCODE_EXTENSIONS;
    assert.equal(extensionsDir('.cursor'), path.join(path.resolve('portable data'), 'extensions'));
    delete process.env.VSCODE_PORTABLE;
    assert.equal(extensionsDir('.cursor'), path.join(os.homedir(), '.cursor', 'extensions'));
  } finally {
    for (const [key, value] of Object.entries(original)) {
      if (value === undefined) delete process.env[key]; else process.env[key] = value;
    }
  }
});

test('Traditional Chinese regions and script, with explicit script taking precedence', () => {
  for (const tag of ['ja', 'ja-JP', 'ja_JP.UTF-8', 'ja-JP@calendar=japanese', 'JA-jp']) {
    assert.equal(resolveLocale(tag), 'ja', tag);
  }
  for (const tag of ['zh-TW', 'zh_HK.UTF-8', 'zh-MO', 'zh-Hant', 'zh-Hant-HK', 'zh-CHT', 'TW', 'HK', 'MO']) {
    assert.equal(resolveLocale(tag), 'zh-tw', tag);
  }
  for (const tag of ['zh-CN', 'zh_SG.UTF-8', 'zh-Hans-HK', 'en-US', 'C.UTF-8', '', undefined]) {
    assert.equal(resolveLocale(tag), 'zh-cn', tag);
  }
});

test('Windows reads UI culture even when a terminal LANG is English', () => {
  let invocation;
  const language = systemLocale({ platform: 'win32', env: { LANG: 'en_US' },
    run: (...args) => { invocation = args; return { status: 0, stdout: 'zh-HK\r\n' }; } });
  assert.equal(language, 'zh-HK');
  assert.ok(invocation[1].includes('(Get-UICulture).Name'));
  assert.equal(invocation[2].windowsHide, true);
  assert.equal(resolveLocale(systemLocale({ platform: 'win32', env: { LANG: 'en_US' },
    run: () => ({ status: 0, stdout: 'ja-JP\r\n' }) })), 'ja');
});

test('macOS reads the first preferred language; Linux respects locale precedence', () => {
  assert.equal(resolveLocale(systemLocale({ platform: 'darwin', env: {}, run: () => ({ status: 0,
    stdout: '(\n "ja-JP",\n "en-US"\n)' }) })), 'ja');
  assert.equal(resolveLocale(systemLocale({ platform: 'linux', env: { LANG: 'ja_JP.UTF-8' } })), 'ja');
  assert.equal(systemLocale({ platform: 'darwin', env: {}, run: () => ({ status: 0, stdout: '(\n "zh-Hant-TW",\n "en-US"\n)' }) }), 'zh-Hant-TW');
  assert.equal(systemLocale({ platform: 'linux', env: { LC_ALL: 'zh_HK.UTF-8', LANG: 'en_US' } }), 'zh_HK.UTF-8');
  assert.equal(systemLocale({ platform: 'linux', env: { LC_ALL: 'C', LANG: 'zh_TW' } }), 'C');
  assert.equal(systemLocale({ platform: 'linux', env: { LANGUAGE: 'zh_TW:en', LANG: 'en_US' } }), 'zh_TW');
  assert.equal(systemLocale({ platform: 'win32', env: {}, run: () => { throw new Error('not available'); }, fallback: () => 'zh-TW' }), 'zh-TW');
});

test('CLI accepts overrides and paths with spaces, equals signs and shell characters', () => {
  assert.deepEqual(parseCli([]), { command: 'install', options: {} });
  assert.deepEqual(parseCli(['--locale', 'zh-tw', 'preview', '--dir=D:/Apps & Tools/IDE=a']), {
    command: 'preview', options: { locale: 'zh-tw', dir: 'D:/Apps & Tools/IDE=a' }
  });
  assert.equal(parseArgs(['--dir=D:/IDE=a']).flags.dir, 'D:/IDE=a');
  assert.equal(parseCli(['--locale=ja']).options.locale, 'ja');
  for (const args of [['--locale=xx'], ['--locale'], ['--dir'], ['--what'], ['remove'], ['install', 'restore'], ['--dir=a', '--install-dir=b']]) {
    assert.throws(() => parseCli(args), args.join(' '));
  }
});

test('help/version run without any editor installation', () => {
  const pkg = readJson(p('package.json'));
  const help = nodeScript(p('bin', 'cli.mjs'), ['--help', '--locale=zh-cn']).stdout;
  assert.match(help, /--locale=zh-cn\|zh-tw\|ja/);
  assert.match(help, /Grok Build \/ Cursor/);
  assert.match(help, /Grok Build\.app 或 Cursor\.app/);
  const japanese = nodeScript(p('bin', 'cli.mjs'), ['--help', '--locale=ja']).stdout;
  assert.match(japanese, /表示言語を指定/);
  assert.match(japanese, /Grok Build\.app または Cursor\.app/);
  assert.equal(nodeScript(p('bin', 'cli.mjs'), ['--version']).stdout.trim(), pkg.version);
});

test('Linux install directories and the grokbuild command are recognized', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-linux-apps-'));
  try {
    const expected = ['cursor', 'grokbuild'].map((dir) => {
      const installRoot = path.join(home, '.local', 'share', dir);
      const appRoot = path.join(installRoot, 'resources', 'app');
      writeJson(path.join(appRoot, 'package.json'), { name: 'cursor' });
      return { installRoot, appRoot };
    });
    const installs = findCursorInstalls({ platform: 'linux', env: {}, home });
    assert.deepEqual(installs.filter(({ installRoot }) => installRoot.startsWith(home)), expected);

    const root = path.join(home, 'share');
    const appRoot = path.join(root, 'resources', 'app');
    fs.mkdirSync(path.join(appRoot, 'bin'), { recursive: true });
    const binary = path.join(root, 'grokbuild');
    const launcher = path.join(root, 'bin', 'grok-build');
    fs.mkdirSync(path.dirname(launcher), { recursive: true });
    fs.writeFileSync(binary, '');
    fs.writeFileSync(launcher, '');
    assert.equal(cursorCli(root, appRoot, 'linux'), binary);
    assert.equal(isShellLauncher(launcher), true);
    assert.equal(isShellLauncher(binary), false);
    fs.rmSync(binary);
    assert.equal(cursorCli(root, appRoot, 'linux'), launcher);
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test('the window title is shown with the internal product name', () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-product-name-'));
  try {
    const appRoot = path.join(home, 'resources', 'app');
    fs.mkdirSync(appRoot, { recursive: true });
    writeJson(path.join(appRoot, 'package.json'), { name: 'cursor' });
    writeJson(path.join(appRoot, 'product.json'), {
      nameLong: 'Cursor', nameShort: 'Cursor', nameDisplay: 'Grok Build', version: '3.33.23'
    });
    assert.equal(readCursorInfo(appRoot).productName, 'Grok Build (Cursor)');
    writeJson(path.join(appRoot, 'product.json'), { nameLong: 'Cursor', version: '3.30.14' });
    assert.equal(readCursorInfo(appRoot).productName, 'Cursor');
  } finally { fs.rmSync(home, { recursive: true, force: true }); }
});

test('a plain file in the extensions folder is not read as an extension directory', () => {
  // `~/.cursor/extensions` holds `extensions.json` and `.obsolete` next to the extension
  // folders; treating them as folders read `<file>/package.json` and threw ENOTDIR, which
  // ended a finished install with exit code 1.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cursor-lp-ext-'));
  try {
    fs.writeFileSync(path.join(dir, 'extensions.json'), '[]');
    fs.writeFileSync(path.join(dir, '.obsolete'), '{"old.id":"1"}');
    const config = readJson(p('config.json'));
    const ours = path.join(dir, `polang233.cursor-language-pack-${config.version}`);
    fs.mkdirSync(ours);
    fs.writeFileSync(path.join(ours, 'package.json'), JSON.stringify({
      publisher: 'polang233',
      name: 'cursor-language-pack',
      version: config.version,
      contributes: { localizations: [{ languageId: 'zh-cn', translations: [{ id: 'vscode' }] }] }
    }));
    writeJson(path.join(dir, 'extensions.json'), [{ identifier: { id: 'polang233.cursor-language-pack' },
      version: config.version, relativeLocation: path.basename(ours) }]);

    assert.equal(packInstalled(dir), true, 'the pack itself is still detected');
    assert.doesNotThrow(() => conflictingPacks(dir, 'zh-cn'));
    assert.deepEqual(conflictingPacks(dir, 'zh-cn'), [], 'our own pack is never a conflict');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('pack readiness requires registration of the current version at its actual directory', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cursor-lp-registry-中文 %20-'));
  const config = readJson(p('config.json'));
  const id = 'polang233.cursor-language-pack';
  const folder = `${id}-${config.version}-universal`;
  const manifest = { publisher: 'polang233', name: 'cursor-language-pack', version: config.version };
  const entry = { identifier: { id: id.toUpperCase() }, version: config.version, relativeLocation: folder };
  const registry = path.join(dir, 'extensions.json');
  try {
    writeJson(path.join(dir, folder, 'package.json'), manifest);
    assert.equal(packInstalled(dir), false, 'a directory without a registry is not installed');
    writeJson(registry, []);
    assert.equal(packInstalled(dir), false, 'an uninstalled pack can leave its files behind');
    writeJson(registry, [entry]);
    assert.equal(packInstalled(dir), true, 'registered current version, including platform suffixes');
    for (const changed of [
      { identifier: { id: 'other.language-pack' } },
      { version: '0.0.1' },
      { relativeLocation: 'missing-directory' },
      { relativeLocation: 'extensions.json' }
    ]) {
      writeJson(registry, [{ ...entry, ...changed }]);
      assert.equal(packInstalled(dir), false, JSON.stringify(changed));
    }
    writeJson(registry, [entry]);
    writeJson(path.join(dir, folder, 'package.json'), { ...manifest, version: '0.0.1' });
    assert.equal(packInstalled(dir), false, 'registry and manifest versions must agree');
    writeJson(path.join(dir, folder, 'package.json'), { ...manifest, publisher: 'other' });
    assert.equal(packInstalled(dir), false, 'registry and manifest identifiers must agree');
    writeJson(path.join(dir, folder, 'package.json'), manifest);
    const location = { scheme: 'file', path: decodeURIComponent(pathToFileURL(path.join(dir, folder)).pathname) };
    writeJson(registry, [{ ...entry, relativeLocation: undefined, location }]);
    assert.equal(packInstalled(dir), true, 'older registry entries use a file URI location');
    writeJson(registry, [{ ...entry, relativeLocation: undefined, location: { ...location, scheme: 'https' } }]);
    assert.equal(packInstalled(dir), false, 'only local extension locations are supported');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('installer rejects residual directories and verifies a successful CLI exit before removing conflicts', () => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'cursor-lp-install-'));
  const config = readJson(p('config.json'));
  const home = path.join(temp, 'user');
  const install = path.join(temp, 'Apps & Tools', 'Cursor=test');
  const app = path.join(install, 'resources', 'app');
  const dataFolder = '.cursor-issue3-test';
  const data = path.join(home, dataFolder);
  const extensions = path.join(data, 'extensions');
  const id = 'polang233.cursor-language-pack';
  const folder = `${id}-${config.version}`;
  const manifest = { publisher: 'polang233', name: 'cursor-language-pack', version: config.version };
  const entry = { identifier: { id }, version: config.version, relativeLocation: folder };
  const registry = path.join(extensions, 'extensions.json');
  const env = { ...process.env, HOME: home, USERPROFILE: home,
    APPDATA: path.join(home, 'AppData', 'Roaming'), LOCALAPPDATA: path.join(home, 'AppData', 'Local') };
  const run = (extra = []) => spawnSync(process.execPath, [p('scripts', 'translate-install.mjs'),
    `--dir=${install}`, '--locale=zh-cn', '--yes', ...extra], { env, encoding: 'utf8', windowsHide: true });
  try {
    writeJson(path.join(app, 'package.json'), { name: 'cursor' });
    writeJson(path.join(app, 'product.json'), { version: config.target.verifiedCursorVersions.at(-1),
      commit: 'issue3', dataFolderName: dataFolder });
    const target = path.join(app, 'out', 'vs', 'workbench', 'workbench.desktop.main.js');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, 'const ui={label:"Sign In"};');
    writeJson(path.join(extensions, folder, 'package.json'), manifest);
    writeJson(registry, []);
    let result = run();
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /缺少当前版本的 VSIX 或 Grok Build \/ Cursor 命令行入口/);
    writeJson(registry, [entry]);
    result = run();
    assert.equal(result.status, 0, result.stdout + result.stderr);
    writeJson(registry, []);
    const official = path.join(extensions, 'official-test', 'package.json');
    writeJson(official, { publisher: 'ms-ceintl', name: 'vscode-language-pack-zh-hans',
      contributes: { localizations: [{ languageId: 'zh-cn', translations: [{ id: 'vscode' }] }] } });
    const executable = path.join(install, process.platform === 'win32' ? 'Cursor.exe' : 'cursor');
    try { fs.linkSync(process.execPath, executable); } catch { fs.copyFileSync(process.execPath, executable); }
    fs.writeFileSync(path.join(app, 'out', 'cli.js'), `
const fs = require('node:fs'), path = require('node:path');
const args = process.argv.slice(2);
const data = ${JSON.stringify(data)};
fs.appendFileSync(path.join(data, 'cli-calls.jsonl'), JSON.stringify(args) + '\\n');
if (args[0] === '--install-extension' && fs.existsSync(path.join(data, 'register'))) {
  fs.writeFileSync(${JSON.stringify(registry)}, JSON.stringify([${JSON.stringify(entry)}]));
} else if (args[0] === '--uninstall-extension') {
  fs.rmSync(${JSON.stringify(path.dirname(official))}, {recursive:true,force:true});
}
`);
    const vsix = path.join(temp, 'fixture.vsix');
    fs.writeFileSync(vsix, 'fixture');
    result = run([`--vsix=${vsix}`]);
    assert.equal(result.status, 1, result.stdout + result.stderr);
    assert.match(result.stderr, /未检测到当前版本语言扩展的有效安装登记/);
    assert.ok(fs.existsSync(official), 'an unverified CLI success preserves the working pack');
    fs.writeFileSync(path.join(data, 'register'), '');
    result = run([`--vsix=${vsix}`]);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.equal(packInstalled(extensions), true);
    assert.equal(fs.existsSync(official), false);
    const calls = fs.readFileSync(path.join(data, 'cli-calls.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
    assert.deepEqual(calls.map((args) => args[0]), ['--install-extension', '--install-extension', '--uninstall-extension']);
    assert.ok(calls[1].includes('--force'), 'residual files are repaired through the Cursor CLI');
  } finally {
    assert.equal(path.dirname(temp), path.resolve(os.tmpdir()));
    fs.rmSync(temp, { recursive: true, force: true });
  }
});

test('a conflicting pack is reported, and an empty folder is still safe', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cursor-lp-ext-'));
  try {
    assert.equal(packInstalled(dir), false);
    assert.deepEqual(conflictingPacks(dir, 'zh-cn'), []);
    const other = path.join(dir, 'ms-ceintl.vscode-language-pack-zh-hans-1.128.0');
    fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, 'package.json'), JSON.stringify({
      publisher: 'MS-CEINTL',
      name: 'vscode-language-pack-zh-hans',
      contributes: { localizations: [{ languageId: 'zh-cn', translations: [{ id: 'vscode' }] }] }
    }));
    assert.deepEqual(conflictingPacks(dir, 'zh-cn'), ['MS-CEINTL.vscode-language-pack-zh-hans']);
    assert.deepEqual(conflictingPacks(dir, 'zh-tw'), []);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
