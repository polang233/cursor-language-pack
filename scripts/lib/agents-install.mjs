import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { atomicReplace, reportAppProcesses } from './install-maintenance.mjs';
import { agentsPlan, validTarget } from './agents-locale.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const installed = '重新打开新版智能体窗口，在 Settings → General → Language 选择「繁體中文」。';

function current(file) {
  const stat = fs.lstatSync(file, { throwIfNoEntry: false });
  if (!stat) return null;
  if (!stat.isFile()) throw new Error('不是普通文件：' + file);
  return hash(fs.readFileSync(file));
}

export function runAgents({ appRoot, canonical, buildDir, command, version }) {
  const root = path.join(appRoot, 'molten', 'dist');
  const state = path.join(buildDir, 'agents');
  const journal = path.join(state, 'record.json');
  const record = fs.existsSync(journal) ? JSON.parse(fs.readFileSync(journal, 'utf8')) : null;
  const backup = entry => path.join(state, entry.original + '.bak');
  function target(entry) {
    if (!validTarget(entry.rel, entry.original === null) || !/^[a-f0-9]{64}$/.test(entry.patched)
        || (entry.original !== null && !/^[a-f0-9]{64}$/.test(entry.original))) throw new Error('无效的繁中恢复记录。');
    const file = path.join(root, entry.rel);
    const tail = path.relative(fs.realpathSync(appRoot), fs.realpathSync(path.dirname(file)));
    if (tail.startsWith('..') || path.isAbsolute(tail)) throw new Error('目标目录超出应用范围。');
    return file;
  }
  console.log('Grok Build ' + version + ' · 新版智能体窗口 · 繁體中文');
  if (record && (record.install !== canonical || record.version !== version || record.files?.length !== 8)) {
    throw new Error('繁中恢复记录与当前版本不符。');
  }
  if (command === 'status') {
    if (!record) return console.log('当前版本没有社区繁中安装记录。');
    const count = record.files.filter(e => current(target(e)) === e.patched).length;
    console.log('繁中补丁完整 ' + count + '/' + record.files.length + '。');
    if (count !== record.files.length) console.log('请先检查文件并执行 restore --agents。');
    return;
  }
  if (command === 'install' || command === 'restore') reportAppProcesses('cursor', canonical, { writing: true });

  // 先核对全部文件和备份，再按注册顺序逆序撤销，避免映射指向已删除的语言资源。
  function restore(files) {
    for (const entry of files) {
      const actual = current(target(entry));
      if (actual !== entry.original && actual !== entry.patched) throw new Error('文件有外部改动，已保留：' + entry.rel);
      if (entry.original !== null && current(backup(entry)) !== entry.original) throw new Error('原始备份缺失或损坏：' + entry.rel);
    }
    for (const entry of [...files].reverse()) {
      const file = target(entry);
      const actual = current(file);
      if (actual === entry.original) continue;
      if (actual !== entry.patched) throw new Error('恢复期间文件已改变：' + entry.rel);
      if (entry.original === null) fs.unlinkSync(file);
      else atomicReplace(file, fs.readFileSync(backup(entry)), actual);
    }
    fs.unlinkSync(journal);
    for (const entry of files) if (entry.original) fs.rmSync(backup(entry), { force: true });
    if (!fs.readdirSync(state).length) fs.rmdirSync(state);
  }
  if (command === 'restore') {
    if (!record) return console.log('当前版本没有需要恢复的繁中补丁。');
    restore(record.files);
    return console.log('已恢复新版智能体窗口的原始文件。');
  }
  if (record) {
    if (record.files.some(e => current(target(e)) !== e.patched)) throw new Error('补丁不完整，请先执行 restore --agents。');
    return console.log('繁中已安装。' + installed);
  }
  if (!fs.existsSync(root)) throw new Error('未找到新版智能体窗口资源。旧工作台请使用 --locale=zh-tw。');
  const plan = agentsPlan(root);
  const files = plan.map(({ rel, before, text }) => ({
    rel, original: before === null ? null : hash(before), patched: hash(text)
  }));
  for (const entry of files) {
    if (current(target(entry)) !== entry.original) throw new Error('准备期间文件已改变：' + entry.rel);
    console.log((entry.original ? '注册 ' : '新增 ') + entry.rel);
  }
  if (command === 'preview') return console.log('预览完成，未修改文件。');
  fs.mkdirSync(state, { recursive: true });
  for (const [index, entry] of files.entries()) {
    if (!entry.original) continue;
    const file = backup(entry);
    if (!fs.existsSync(file)) fs.writeFileSync(file, plan[index].before, { flag: 'wx' });
    if (current(file) !== entry.original) throw new Error('原始备份校验失败：' + entry.rel);
  }
  const temp = journal + '.' + process.pid + '.tmp';
  fs.writeFileSync(temp, JSON.stringify({ install: canonical, version, files }, null, 2), { flag: 'wx' });
  fs.renameSync(temp, journal);
  try {
    for (const [index, entry] of files.entries()) {
      const file = target(entry);
      if (entry.original) atomicReplace(file, plan[index].text, entry.original);
      else fs.writeFileSync(file, plan[index].text, { flag: 'wx' });
      if (current(file) !== entry.patched) throw new Error('写入校验失败：' + entry.rel);
    }
  } catch (error) {
    try { restore(files); }
    catch (recovery) { throw new Error(error.message + '；已保留恢复记录，请执行 restore --agents。' + recovery.message); }
    throw error;
  }
  console.log(installed);
}
