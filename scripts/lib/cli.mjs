import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { spawnSync } from 'node:child_process';
import { p, readJson } from './util.mjs';
import { resolveLocale, systemLocale } from './system-locale.mjs';
import { backupLimit, missingInstallMessage } from './install-maintenance.mjs';

const COMMANDS = ['install', 'preview', 'status', 'restore'];
const LOCALES = readJson(p('config.json')).locales.filter(l => l.enabled !== false);
const LOCALE_IDS = LOCALES.map(l => l.id);

export function parseCli(args) {
  const options = {};
  let command;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--help' || arg === '-h') { options.help = true; continue; }
    if (arg === '--version' || arg === '-v') { options.version = true; continue; }
    if (arg === '--agents') { options.agents = true; continue; }
    if (arg === '--yes' || arg === '-y') { options.yes = true; continue; }
    if (arg.startsWith('--')) {
      const equal = arg.indexOf('=');
      const key = arg.slice(2, equal < 0 ? undefined : equal);
      if (!['locale', 'dir', 'install-dir', 'keep-backups'].includes(key)) throw new Error(`未知参数：${arg}`);
      const value = equal < 0 ? args[++i] : arg.slice(equal + 1);
      if (!value || value.startsWith('--')) throw new Error(`--${key} 需要一个值。`);
      const canonical = key === 'install-dir' ? 'dir' : key;
      if (options[canonical] !== undefined) throw new Error(`--${canonical} 只能指定一次。`);
      options[canonical] = value;
    } else {
      if (command || !COMMANDS.includes(arg)) throw new Error(`未知命令：${arg}`);
      command = arg;
    }
  }
  if (options.locale && !['auto', ...LOCALE_IDS].includes(options.locale)) {
    throw new Error(`语言可选 auto、${LOCALE_IDS.join('、')}。`);
  }
  if (options.agents && options.locale && options.locale !== 'zh-tw') throw new Error('--agents 目前仅支持 zh-tw。');
  if (options.agents && options['keep-backups'] !== undefined) throw new Error('--keep-backups 只适用于工作台补丁。');
  return { command: command ?? 'install', options };
}

export async function runCli(product, args = process.argv.slice(2)) {
  try {
    const { command, options } = parseCli(args);
    const name = product === 'cursor' ? 'Cursor' : 'Kiro';
    const app = product === 'cursor' ? 'Grok Build / Cursor' : name;
    const title = product === 'cursor' ? 'Cursor Language Pack（Grok Build）' : `${name} Language Pack`;
    const macApps = product === 'cursor' ? 'Grok Build.app 或 Cursor.app' : `${name}.app`;
    const macAppsJa = product === 'cursor' ? 'Grok Build.app または Cursor.app' : `${name}.app`;
    if (options['keep-backups'] !== undefined) backupLimit(options['keep-backups']);
    const pkg = readJson(p('package.json'));
    if (options.version) { console.log(pkg.version); return; }
    if (options.help) {
      if (product === 'cursor') console.log('--agents  为新版智能体窗口单独注册繁體中文，支持 install / preview / status / restore，不修改编辑器。');
      console.log((options.locale && options.locale !== 'auto' ? options.locale : resolveLocale(systemLocale())) === 'ja'
        ? '--keep-backups=N  保持するバックアップの合計数（現在のバージョンを含む、既定値 3）。未完了の復元記録は追加で保持します。'
        : '--keep-backups=N  保留的备份版本总数（含当前版本，默认 3）；未完成的恢复记录会额外保留。');
      if ((options.locale && options.locale !== 'auto' ? options.locale : resolveLocale(systemLocale())) === 'ja') {
        console.log(`${title}\n\nnpx ${pkg.name}@latest [install|preview|status|restore] [オプション]\n\n省略時はインストールします。先に ${app} を完全に終了し、完了後に起動し直してください。\n  --locale=${LOCALE_IDS.join('|')}  表示言語を指定（省略時はシステム言語）\n  --dir=<パス>           インストール先を指定。macOS は ${macAppsJa} も指定可能\n  --yes                  複数ある場合は --dir で選択\n  --help                 ヘルプを表示\n  --version              バージョンを表示\n\n日本語のシステムでは日本語、TW/HK/MO・zh-Hant では繁体字、それ以外は簡体字を選びます。\nrestore はアプリのファイルを復元します。表示言語と拡張機能は ${app} 内で変更できます。`);
        return;
      }
      console.log(`${title}\n\nnpx ${pkg.name}@latest [install|preview|status|restore] [选项]\n\n不带命令时安装。先完全退出 ${app}，完成后重新打开。\n  --locale=${LOCALE_IDS.join("|")}  指定语言，默认按系统语言选择\n  --dir=<路径>          指定安装目录，macOS 可填 ${macApps}\n  --yes                 多份安装时要求用 --dir 指定，跳过选择\n  --help                显示帮助\n  --version             显示版本\n\n日语系统默认日本語；台湾、香港、澳门及 zh-Hant 默认繁体，其他系统默认简体。\nrestore 恢复程序文件，显示语言和语言扩展可在 ${app} 内调整。`);
      return;
    }
    const paths = await import(`./${product}-paths.mjs`);
    let dir = options.dir;
    if (!dir) {
      const installs = product === 'cursor' ? paths.findCursorInstalls() : paths.findKiroInstalls();
      if (installs.length === 1) dir = installs[0].installRoot;
      else if (installs.length > 1) {
        const list = installs.map((item, i) => `  ${i + 1}. ${item.installRoot}`).join('\n');
        if (options.yes || !process.stdin.isTTY || !process.stdout.isTTY) {
          throw new Error(`找到多份 ${app}，请用 --dir 指定：\n${list}`);
        }
        console.log(`选择 ${app} 安装目录：\n${list}`);
        const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
        let answer;
        try { answer = await rl.question('输入编号：'); } finally { rl.close(); }
        if (!/^\d+$/.test(answer.trim())) throw new Error('已取消。');
        dir = installs[Number(answer.trim()) - 1]?.installRoot;
        if (!dir) throw new Error('已取消。');
      } else throw new Error(missingInstallMessage(name, null, command));
    }
    dir = path.resolve(dir);
    if (/\.app$/i.test(dir)) dir = path.join(dir, 'Contents');
    const kiroRoot = path.join(dir, 'resources', 'app');
    const appRoot = product === 'cursor'
      ? paths.cursorAppRoot(dir)
      : fs.existsSync(path.join(kiroRoot, 'package.json')) ? kiroRoot : null;
    if (!appRoot) throw new Error(missingInstallMessage(name, dir, command));
    const flags = [`--${product === 'cursor' ? 'dir' : 'install-dir'}=${dir}`];
    if (options['keep-backups'] !== undefined) flags.push(`--keep-backups=${options['keep-backups']}`);
    if (options.agents) {
      if (product !== 'cursor') throw new Error('--agents 仅适用于 Grok Build。');
      flags.push('--agents');
    }
    if (command === 'restore') flags.push(product === 'cursor' ? '--undo' : '--restore');
    else if (command === 'status') flags.push('--status');
    else if (options.agents) {
      if (command === 'preview') flags.push('--preview');
    } else {
      const config = readJson(p('config.json'));
      const info = product === 'cursor' ? paths.readCursorInfo(appRoot) : paths.readKiroInfo(appRoot);
      const version = product === 'cursor' ? info.cursorVersion : info.kiroVersion;
      const verified = product === 'cursor' ? config.target.verifiedCursorVersions : config.target.verifiedKiroVersions;
      if (version && !verified.includes(version)) console.warn(`${app} ${version} 尚未验证，新增或变更的文案可能显示英文。`);
      const detected = options.locale && options.locale !== 'auto' ? null : systemLocale();
      const locale = detected === null ? options.locale : resolveLocale(detected);
      const label = LOCALES.find(l => l.id === locale)?.localizedLanguageName ?? locale;
      console.log(locale === 'ja'
        ? `表示言語：${label}${detected === null ? '' : `（システム：${detected}）`}。--locale で変更できます。`
        : `语言：${label}${detected === null ? '' : `（系统 ${detected}）`}。可用 --locale=${LOCALE_IDS.join('|')} 更改。`);
      flags.push(`--locale=${locale}`);
      if (command === 'install') {
        const vsix = [p('assets', 'language-pack.vsix'), p('dist', `${config.namePrefix}-${config.version}.vsix`)]
          .find((file) => fs.existsSync(file));
        if (!vsix) throw new Error('包内缺少语言扩展。源码运行前请执行 npm run package:npm。');
        flags.push(`--vsix=${vsix}`);
        if (product === 'kiro') flags.push('--apply');
      } else if (product === 'cursor') flags.push('--preview');
    }
    flags.push('--yes');
    const script = product === 'cursor' ? 'translate-install.mjs' : 'patch-install.mjs';
    const result = spawnSync(process.execPath, [p('scripts', script), ...flags], { stdio: 'inherit', windowsHide: true });
    if (result.error) throw result.error;
    process.exitCode = result.status ?? 1;
  } catch (err) {
    console.error(`安装工具：${err.message}`);
    process.exitCode = 1;
  }
}
