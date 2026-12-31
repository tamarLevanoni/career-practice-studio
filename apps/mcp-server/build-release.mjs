import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const root = resolve(here, '../..');
export const requiredFiles = [
  'package.json',
  'agents/career-practice-agent.md',
  ...['studio','onboarding','build','planning','coach','progress','games','glossary','validation'].map(name => 'skills/career-practice-'+name+'/SKILL.md'),
  'packages/core/rules.json', 'packages/core/themes.json', 'packages/core/schemas.json', 'packages/core/index.mjs',
  'adapters/chatgpt.md', 'adapters/claude.md', 'adapters/generic.md',
  'docs/blueprint.md', 'docs/onboarding.md', 'docs/validation.md',
  'templates/personal/index.html', 'templates/personal/app.mjs', 'templates/personal/styles.css', 'templates/personal/messages.json',
];
export const optionalFiles = ['README.md', 'docs/install.md', 'RELEASE-NOTES.md', 'prompts/bootstrap.md', 'templates/personal/README.md', 'templates/personal/build.mjs'];
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const MAX_FILE_BYTES = 256 * 1024;

// Only maintainer-reviewed source paths may be packaged. No globs, runtime filesystem,
// PII directories, custom user paths, environment variables or secrets.
function safeRead(base, relativePath) {
  const file = resolve(base, relativePath);
  const baseReal = realpathSync(base);
  const fileReal = realpathSync(file);
  if (!fileReal.startsWith(baseReal + sep) || fileReal !== file || !lstatSync(file).isFile())
    throw new Error('Bundle source must be a real regular file under the repository: ' + relativePath);
  const bytes = readFileSync(file);
  if (bytes.length > MAX_FILE_BYTES) throw new Error('Bundle source exceeds per-file size limit: ' + relativePath);
  // Reject non-UTF-8 to keep the protocol text transport lossless.
  const content = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
  return { content, bytes: bytes.length, characters: Array.from(content).length, sha256: hash(bytes) };
}

export function buildRelease(base = root, out = resolve(here, '.generated/release.mjs')) {
  const { version } = JSON.parse(readFileSync(resolve(base, 'package.json'), 'utf8'));
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:-[A-Za-z0-9.-]+)?$/.test(version))
    throw new Error('Root package.json needs a semantic release version.');
  const paths = [...requiredFiles, ...optionalFiles.filter((path) => existsSync(resolve(base, path)))].sort();
  const contentByPath = Object.create(null);
  const files = paths.map((path) => {
    const { content, ...meta } = safeRead(base, path);
    if (path.endsWith('.json')) JSON.parse(content);
    contentByPath[path] = content;
    return { path, ...meta };
  });
  const digest = hash(JSON.stringify({ version, files }));
  const releaseId = version + '+sha256.' + digest;
  const release = { version, releaseId, digest, files, contentByPath };
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, '// GENERATED from approved public release source. Do not hand-edit.\nexport default ' + JSON.stringify(release) + ';\n');
  return release;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const release = buildRelease();
  console.error('Bundled ' + release.releaseId + ' (' + release.files.length + ' files)');
}
