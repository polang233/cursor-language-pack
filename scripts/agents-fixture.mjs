import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

export function agentsFixture(app) {
  const root = path.join(app, 'molten', 'dist');
  const files = {
    'renderer/i18n-locales/zh-CN.json': JSON.stringify({ key: ['打开设置', ['source']], plural: [['n', 'plural', { other: ['关闭'] }]] }),
    'renderer/kit-locales/zh-CN.json': JSON.stringify({ locale: 'zh-CN', messages: { close: '关闭' } }),
    'renderer/assets/schema-a.js': 'const languages=[{tag:`zh-TW`}]',
    'renderer/assets/document-b.js': 'const m={"zh-CN":X(`zh-CN`,new URL(`../i18n-locales/zh-CN.json`,import.meta.url).href)}',
    'renderer/assets/kit-locales-c.js': 'new Map([[`zh-CN`,new URL(`../kit-locales/zh-CN.json`,import.meta.url).href]])',
    'renderer/assets/board-name-d.js': 'new Map([[`zh-CN`,()=>t(()=>import(`./zh-cn-e.js`),[],import.meta.url)]])',
    'renderer/assets/zh-cn-e.js': 'export const copy={name:`设置`}',
    'electron-main/host.cjs': 'const m={"zh-CN":()=>require(Lr.default.join(__dirname,"locales","zh-CN.cjs"))}',
    'electron-main/locales/zh-CN.cjs': 'module.exports={messages:{close:["\\u5173\\u95ed"]}}'
  };
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true });
    fs.writeFileSync(path.join(root, name), text);
  }
  return { root, files, catalog: path.join(root, 'renderer/i18n-locales/zh-TW.json') };
}

export function exerciseAgents(app, run) {
  const { root, files, catalog } = agentsFixture(app);
  run('preview');
  assert.ok(!fs.existsSync(catalog));
  run('install');
  const bytes = fs.readFileSync(catalog, 'utf8');
  assert.deepEqual(JSON.parse(bytes), { key: ['開啟設定', ['source']], plural: [['n', 'plural', { other: ['關閉'] }]] });
  assert.match(run('status'), /8\/8/);
  run('install');
  assert.equal(fs.readFileSync(catalog, 'utf8'), bytes);
  fs.writeFileSync(catalog, 'external');
  run('restore', false);
  assert.equal(fs.readFileSync(catalog, 'utf8'), 'external');
  assert.match(fs.readFileSync(path.join(root, 'electron-main/host.cjs'), 'utf8'), /zh-TW/);
  fs.writeFileSync(catalog, bytes);
  run('restore');
  run('restore');
  for (const [name, text] of Object.entries(files)) assert.equal(fs.readFileSync(path.join(root, name), 'utf8'), text);
  for (const name of Object.keys(files).filter(f => /zh-cn/i.test(f))) {
    assert.ok(!fs.existsSync(path.join(root, name.replace('zh-CN', 'zh-TW').replace('zh-cn', 'zh-tw'))));
  }
}
