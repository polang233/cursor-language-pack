import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCli } from './lib/cli.mjs';
import { agentsPlan, validTarget } from './lib/agents-locale.mjs';
import { agentsFixture } from './agents-fixture.mjs';

test('新版窗口必须显式选择，不接受无效组合', () => {
  assert.equal(parseCli(['preview', '--agents', '--locale=zh-tw']).options.agents, true);
  assert.equal(parseCli(['--locale=zh-tw']).options.agents, undefined);
  assert.throws(() => parseCli(['--agents', '--locale=ja']), /zh-tw/);
  assert.throws(() => parseCli(['--agents', '--keep-backups=1']), /工作台/);
  assert.equal(validTarget('../electron-main/host.cjs', false), false);
  assert.equal(validTarget('electron-main/host.cjs', true), false);
});

test('保留原版语言，拒绝覆盖已有资源或猜测新结构', t => {
  const app = fs.mkdtempSync(path.join(os.tmpdir(), 'agents-tw-'));
  t.after(() => fs.rmSync(app, { recursive: true, force: true }));
  const { root, catalog } = agentsFixture(app);
  const plan = agentsPlan(root);
  assert.equal(plan.length, 8);
  for (const { rel, before, text } of plan) {
    assert.ok(validTarget(rel, before === null));
    if (before !== null) {
      assert.match(text, /zh-CN/);
      assert.match(text, /zh-TW/);
    }
  }
  assert.match(plan.find(x => x.rel.endsWith('zh-TW.cjs')).text, /\\u95dc\\u9589/);
  fs.writeFileSync(catalog, 'existing');
  assert.throws(() => agentsPlan(root), /已有繁中/);
  assert.equal(fs.readFileSync(catalog, 'utf8'), 'existing');
  fs.unlinkSync(catalog);
  const doc = path.join(root, 'renderer/assets/document-b.js');
  fs.appendFileSync(doc, fs.readFileSync(doc));
  assert.throws(() => agentsPlan(root), /映射/);
  assert.ok(!fs.existsSync(catalog));
});
