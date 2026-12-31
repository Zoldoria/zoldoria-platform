// Consistency check for the vendored design token bundle. Runs without access to the design repository and without
// dependencies (`pnpm --filter @zoldoria/design-tokens test`, part of `pnpm test` at the root).
//
// Fails when a file differs from its hash in generated/MANIFEST.json, a listed file is missing, the bundle is not
// stamped with a committed revision, the package version does not match the bundle version, an export points at a
// missing file, or raw color scales leaked into the consumer stylesheet.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const here = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const generated = join(here, 'generated');
const read = (path) => readFile(join(generated, path));
const pkg = JSON.parse(await readFile(join(here, 'package.json'), 'utf8'));
const manifest = JSON.parse((await read('MANIFEST.json')).toString('utf8'));
const sha256 = (content) => createHash('sha256').update(content).digest('hex');

await test('every file in the manifest exists with its recorded hash and size', async () => {
  assert.ok(manifest.files.length > 0, 'the manifest lists no files');
  for (const file of manifest.files) {
    const content = await read(file.path).catch(() => undefined);
    assert.ok(content, `generated/${file.path} is listed in the manifest but missing`);
    assert.equal(
      sha256(content),
      file.sha256,
      `generated/${file.path} differs from the manifest hash`,
    );
    assert.equal(content.byteLength, file.bytes, `generated/${file.path} has a different size`);
  }
});

await test('the bundle carries the files the platform consumes', () => {
  const listed = manifest.files.map((file) => file.path);
  for (const path of ['tokens.css', 'tailwind.css', 'tokens.json', 'fonts.css']) {
    assert.ok(listed.includes(path), `${path} is not in the bundle`);
  }
  assert.ok(
    listed.some((file) => file.startsWith('fonts/') && file.endsWith('.woff2')),
    'no font files',
  );
  assert.ok(
    listed.some((file) => file.startsWith('fonts/licenses/')),
    'font license texts are missing',
  );
});

await test('the bundle is stamped with a committed design revision', async () => {
  assert.notEqual(manifest.sourceTree, 'uncommitted');
  assert.notEqual(manifest.sourceRevision, 'uncommitted');
  assert.match(manifest.sourceTree, /^[0-9a-f]{40}$/);
  for (const file of manifest.files.filter((f) => f.path.endsWith('.css'))) {
    const css = (await read(file.path)).toString('utf8');
    const header = css.slice(0, css.indexOf('*/'));
    assert.ok(
      header.includes(`sourceTree: ${manifest.sourceTree}`),
      `${file.path} is not stamped with the manifest revision`,
    );
  }
  const json = JSON.parse((await read('tokens.json')).toString('utf8'));
  assert.equal(json.$meta.sourceTree, manifest.sourceTree);
  assert.equal(
    pkg.version,
    manifest.bundleVersion,
    'package.json version must mirror the bundle version',
  );
});

await test('every package export resolves to an existing file', async () => {
  const listed = manifest.files.map((file) => file.path);
  for (const [key, target] of Object.entries(pkg.exports)) {
    if (key.endsWith('/*')) {
      // Manifest paths are relative to the bundle root (generated/).
      const folder = target
        .replace(/^\.\//, '')
        .replace(/^generated\//, '')
        .replace(/\*$/, '');
      assert.ok(
        listed.some((file) => file.startsWith(folder)),
        `export ${key} points at ${target}, which has no files`,
      );
      continue;
    }
    const content = await readFile(join(here, target)).catch(() => undefined);
    assert.ok(content, `export ${key} points at ${target}, which does not exist`);
  }
});

await test('the consumer stylesheet exposes semantic roles only, in both themes', async () => {
  const css = (await read('tokens.css')).toString('utf8');
  assert.ok(css.startsWith('/*'), 'tokens.css has no generated header');
  assert.match(css, /:root \{\n {2}color-scheme: light;/);
  assert.match(css, /\[data-theme="dark"\] \{\n {2}color-scheme: dark;/);
  assert.doesNotMatch(
    css,
    /--zld-color-(ink|teal|green|gold|amber|red|slate)-\d+\b/,
    'a raw color scale leaked into tokens.css',
  );
  for (const name of [
    '--zld-color-bg-canvas',
    '--zld-color-action-primary-bg',
    '--zld-font-family-sans',
    '--zld-space-16',
    '--zld-control-height-md',
  ]) {
    assert.ok(css.includes(`${name}:`), `tokens.css is missing ${name}`);
  }
  const root = css.slice(0, css.indexOf('[data-theme="dark"]'));
  const dark = css.slice(css.indexOf('[data-theme="dark"]'));
  for (const name of ['--zld-color-bg-canvas', '--zld-color-text-default', '--zld-elevation-3']) {
    assert.ok(
      root.includes(`${name}:`) && dark.includes(`${name}:`),
      `${name} must be defined in both theme blocks`,
    );
  }
});

await test('every variable the Tailwind mapping references is defined by the tokens', async () => {
  const tokens = (await read('tokens.css')).toString('utf8');
  const defined = new Set([...tokens.matchAll(/^\s+(--zld-[\w-]+):/gm)].map((m) => m[1]));
  const tailwind = (await read('tailwind.css')).toString('utf8');
  const referenced = new Set([...tailwind.matchAll(/var\((--zld-[\w-]+)\)/g)].map((m) => m[1]));
  assert.ok(referenced.size > 50, 'tailwind.css references unexpectedly few variables');
  for (const name of referenced)
    assert.ok(
      defined.has(name),
      `tailwind.css references ${name}, which tokens.css does not define`,
    );
  assert.match(
    tailwind,
    /@custom-variant dark \(&:where\(\[data-theme=dark\]/,
    'the dark variant must follow data-theme',
  );
});
