import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readJson } from './util.mjs';

/**
 * Cursor is a Code OSS fork, so the desktop layout matches VS Code:
 *   <install>/resources/app/package.json
 *   <install>/resources/app/product.json
 *   <install>/resources/app/out/            core NLS metadata
 *   <install>/resources/app/extensions/     built-in extensions
 * On macOS <install> is Grok Build.app/Contents or Cursor.app/Contents.
 */
function candidateRoots(platform, env, home) {
  const roots = [];

  if (env.CURSOR_INSTALL_DIR) {
    const root = env.CURSOR_INSTALL_DIR;
    roots.push(/\.app[\\/]*$/i.test(root) ? path.join(root, 'Contents') : root);
  }

  if (platform === 'win32') {
    const bases = [
      env.LOCALAPPDATA && path.join(env.LOCALAPPDATA, 'Programs'),
      env.ProgramFiles,
      env['ProgramFiles(x86)'],
      path.join(home, 'AppData', 'Local', 'Programs')
    ].filter(Boolean);
    for (const base of bases) {
      roots.push(path.join(base, 'cursor'), path.join(base, 'Cursor'));
    }
    for (const drive of ['C', 'D', 'E', 'F', 'G']) {
      roots.push(`${drive}:\\cursor`, `${drive}:\\Cursor`, `${drive}:\\AI\\cursor`, `${drive}:\\AI\\Cursor`);
    }
  } else if (platform === 'darwin') {
    roots.push(
      '/Applications/Grok Build.app/Contents',
      '/Applications/Cursor.app/Contents',
      path.join(home, 'Applications', 'Grok Build.app', 'Contents'),
      path.join(home, 'Applications', 'Cursor.app', 'Contents')
    );
  } else {
    roots.push(
      '/usr/share/cursor',
      '/usr/share/grokbuild',
      '/opt/Grok Build',
      '/opt/grokbuild',
      '/opt/Cursor',
      '/opt/cursor',
      '/usr/lib/cursor',
      path.join(home, '.local', 'share', 'cursor'),
      path.join(home, '.local', 'share', 'grokbuild')
    );
  }
  return roots;
}

export function cursorAppRoot(installRoot) {
  const folders = path.dirname(installRoot).toLowerCase().endsWith('.app')
    ? ['Resources', 'resources'] : ['resources', 'Resources'];
  for (const folder of folders) {
    const appRoot = path.join(installRoot, folder, 'app');
    if (fs.existsSync(path.join(appRoot, 'package.json'))) return appRoot;
  }
  return null;
}

export function findCursorInstalls({ platform = process.platform, env = process.env, home = os.homedir() } = {}) {
  const seen = new Set();
  const found = [];
  for (const root of candidateRoots(platform, env, home)) {
    const appRoot = cursorAppRoot(root);
    if (!appRoot) continue;
    const key = path.resolve(appRoot).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    found.push({ installRoot: path.resolve(root), appRoot });
  }
  return found;
}

export function findCursorInstall() {
  return findCursorInstalls()[0] ?? null;
}

export function readCursorInfo(appRoot) {
  const pkg = readJson(path.join(appRoot, 'package.json'), {});
  const product = readJson(path.join(appRoot, 'product.json'), {});
  return {
    appRoot,
    cursorVersion: product.version ?? pkg.version ?? null,
    // Underlying Code OSS version — this is what engines.vscode must satisfy.
    // Cursor's product.json uses `vscodeVersion` (camelCase), not `vsCodeVersion`.
    vscodeVersion: product.vscodeVersion ?? product.vsCodeVersion ?? null,
    commit: product.commit ?? null,
    quality: product.quality ?? null,
    // nameDisplay is the window title (Grok Build). nameLong stays Cursor.
    productName: displayedProductName(product, pkg),
    galleryUrl: product.extensionsGallery?.serviceUrl ?? null,
    dataFolderName: product.dataFolderName ?? '.cursor'
  };
}

function displayedProductName(product, pkg) {
  const internalName = product.nameLong ?? product.nameShort ?? pkg.name ?? null;
  const shown = typeof product.nameDisplay === 'string' ? product.nameDisplay.trim() : '';
  if (shown && internalName && shown !== internalName) return `${shown} (${internalName})`;
  return shown || internalName;
}

export function extensionsDir(dataFolderName) {
  if (process.env.VSCODE_EXTENSIONS) return path.resolve(process.env.VSCODE_EXTENSIONS);
  if (process.env.VSCODE_PORTABLE) return path.join(path.resolve(process.env.VSCODE_PORTABLE), 'extensions');
  return path.join(os.homedir(), dataFolderName || '.cursor', 'extensions');
}

export function argvJsonPath(dataFolderName) {
  return path.join(os.homedir(), dataFolderName || '.cursor', 'argv.json');
}

export function findCoreNlsMetadata(appRoot) {
  const out = path.join(appRoot, 'out');
  const metadata = path.join(out, 'nls.metadata.json');
  const keys = path.join(out, 'nls.keys.json');
  const messages = path.join(out, 'nls.messages.json');

  if (fs.existsSync(metadata)) return { layout: 'metadata', metadata };
  if (fs.existsSync(keys)) {
    return { layout: 'keys', keys, messages: fs.existsSync(messages) ? messages : null };
  }
  return { layout: 'none' };
}

export function listBuiltinExtensions(appRoot) {
  const dir = path.join(appRoot, 'extensions');
  if (!fs.existsSync(dir)) return [];

  const result = [];
  for (const name of fs.readdirSync(dir)) {
    const extDir = path.join(dir, name);
    const manifest = path.join(extDir, 'package.json');
    if (!fs.statSync(extDir).isDirectory() || !fs.existsSync(manifest)) continue;

    const pkg = readJson(manifest, null);
    if (!pkg?.name) continue;

    result.push({
      id: `${pkg.publisher || 'vscode'}.${pkg.name}`,
      folder: name,
      dir: extDir,
      manifest,
      version: pkg.version ?? null,
      displayName: pkg.displayName ?? pkg.name,
      hasNls: fs.existsSync(path.join(extDir, 'package.nls.json'))
    });
  }
  return result.sort((a, b) => a.id.localeCompare(b.id));
}

/** Modules that look Cursor-authored (not VS Code multicursor, not remoteAgent). */
export function isCursorAuthoredModule(moduleId) {
  if (/multicursor|cursorUndo|toggleMultiCursor/i.test(moduleId)) return false;
  if (/\/(cursor|composer|aiConfig|aiSettings)\b/i.test(moduleId)) return true;
  if (/\.cursor$/.test(moduleId) || /cursor[A-Z]/.test(moduleId)) return true;
  if (/\/agents\//i.test(moduleId)) return true;
  if (/\/agent(?:Layout|Exec)/i.test(moduleId)) return true;
  if (/services\/agent\//i.test(moduleId) && !/remoteAgent/i.test(moduleId)) return true;
  return false;
}
