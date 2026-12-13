import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { p } from './util.mjs';

const require = createRequire(import.meta.url);

// npm 包自带转换器。开发时直接使用锁定版本，无需加载目标应用的代码。
function converter() {
  const bundled = p('assets', 'opencc', 'cn2t.cjs');
  const cc = require(fs.existsSync(bundled) ? bundled : 'opencc-js/cn2t');
  const convert = cc.Converter({ from: 'cn', to: 'twp' });
  return text => text.replace(/[\p{Script=Han}]+/gu, word =>
    convert(word).replaceAll('許可權', '權限').replaceAll('常規', '一般').replaceAll('設定檔案', '設定檔'));
}

function mapValues(value, convert) {
  if (typeof value === 'string') return convert(value);
  if (Array.isArray(value)) return value.map(item => mapValues(item, convert));
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, mapValues(item, convert)]));
}

// 只转换打包器输出的汉字，保留 JS 转义、占位符和模块包装，不执行安装目录中的脚本。
function convertScript(source, convert) {
  let changed = false;
  const result = source.replace(/(?<!\\)(?:\\u[0-9a-fA-F]{4}|[\p{Script=Han}])+/gu, raw => {
    const text = raw.replace(/\\u([\da-f]{4})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
    const translated = convert(text);
    if (translated === text) return raw;
    changed = true;
    return translated.split('').map(c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')).join('');
  });
  if (!changed) throw new Error('无法识别简体中文脚本资源。');
  return result;
}

const assets = 'renderer/assets/';
const host = 'electron-main/host.cjs';
const catalogs = ['renderer/i18n-locales/', 'renderer/kit-locales/'];
const menu = 'electron-main/locales/zh-CN.cjs';

export function validTarget(rel, added) {
  if (added) return catalogs.some(dir => rel === dir + 'zh-TW.json')
    || rel === menu.replace('zh-CN', 'zh-TW') || /^renderer\/assets\/zh-tw-[\w-]+\.js$/.test(rel);
  return rel === host || /^renderer\/assets\/(?:document|kit-locales|board-name)-[\w-]+\.js$/.test(rel);
}

export function agentsPlan(root) {
  const convert = converter();
  const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');
  const names = fs.readdirSync(path.join(root, assets));
  const asset = prefix => {
    const matches = names.filter(name => name.startsWith(prefix + '-') && name.endsWith('.js'));
    if (matches.length !== 1) throw new Error('找不到唯一的资源模块 ' + prefix);
    return assets + matches[0];
  };
  const plan = [];
  function add(rel, text) {
    if (fs.existsSync(path.join(root, rel))) throw new Error('已有繁中资源，保留原文件：' + rel);
    plan.push({ rel, before: null, text });
  }
  function register(rel, pattern) {
    const before = read(rel);
    const entries = before.match(pattern);
    if (entries?.length !== 1 || before.includes(entries[0].replaceAll('zh-CN', 'zh-TW').replace('zh-cn-', 'zh-tw-'))
        || /zh-TW\.(?:json|cjs)|\/zh-tw-[\w-]+\.js/.test(before)) {
      throw new Error('语言映射已存在或结构不兼容：' + rel);
    }
    const text = before.replace(pattern, entry => entry + ',' + entry.replaceAll('zh-CN', 'zh-TW').replace('zh-cn-', 'zh-tw-'));
    plan.push({ rel, before, text });
  }
  if (!read(asset('schema')).includes('tag:`zh-TW`')) {
    throw new Error('此版本缺少繁體中文语言定义。');
  }
  for (const dir of catalogs) {
    const data = JSON.parse(read(dir + 'zh-CN.json'));
    if (!data || Array.isArray(data) || typeof data !== 'object' || !Object.keys(data).length) throw new Error('无效语言资源：' + dir);
    const output = mapValues(data, convert);
    if (dir.includes('kit-')) {
      if (data.locale !== 'zh-CN' || !data.messages) throw new Error('无法识别组件语言资源。');
      output.locale = 'zh-TW';
    }
    add(dir + 'zh-TW.json', JSON.stringify(output));
  }
  add(menu.replace('zh-CN', 'zh-TW'), convertScript(read(menu), convert));
  const board = asset('zh-cn');
  add(board.replace('zh-cn-', 'zh-tw-'), convertScript(read(board), convert));
  register(asset('document'), /"zh-CN":[\w$]+\(`zh-CN`,new URL\(`\.\.\/i18n-locales\/zh-CN\.json`,import\.meta\.url\)\.href\)/g);
  register(asset('kit-locales'), /\[`zh-CN`,new URL\(`\.\.\/kit-locales\/zh-CN\.json`,import\.meta\.url\)\.href\]/g);
  const boardName = asset('board-name');
  if (!read(boardName).includes('./' + path.basename(board))) throw new Error('白板资源与映射不一致。');
  register(boardName, /\[`zh-CN`,\(\)=>[\w$]+\(\(\)=>import\(`\.\/zh-cn-[\w-]+\.js`\),\[\],import\.meta\.url\)\]/g);
  register(host, /"zh-CN":\(\)=>require\([\w$]+\.default\.join\(__dirname,"locales","zh-CN\.cjs"\)\)/g);
  return plan;
}
