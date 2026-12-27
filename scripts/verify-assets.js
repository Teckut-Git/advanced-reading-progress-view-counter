#!/usr/bin/env node
/**
 * Build and verify the committed, WP.org-facing assets under build/.
 *
 * Sources live in src/. Running `npm run build` regenerates the minified JS
 * bundles and copies the CSS, then verifies every shipped asset is present and
 * non-empty.
 */

const fs = require('fs');
const path = require('path');
const terser = require('terser');

const root = path.resolve(__dirname, '..');
const jsTargets = [
  ['src/js/arpvc-admin.js', 'build/js/arpvc-admin.min.js'],
  ['src/js/scroll-tracker.js', 'build/js/scroll-tracker.min.js'],
  ['src/js/view-tracker.js', 'build/js/view-tracker.min.js'],
];
const cssTargets = [
  ['src/css/admin.css', 'build/css/admin.css'],
  ['src/css/main.css', 'build/css/main.css'],
];

async function main() {
  let failed = false;

  for (const [source, target] of jsTargets) {
    const sourcePath = path.join(root, source);
    const targetPath = path.join(root, target);

    if (!fs.existsSync(sourcePath)) {
      console.error(`MISSING  ${source}`);
      failed = true;
      continue;
    }

    const code = fs.readFileSync(sourcePath, 'utf8');

    // Guard against passing a component as a string tag (e.g. h( 'Button' )),
    // which renders an unstyled custom element instead of the React component.
    if (source === 'src/js/arpvc-admin.js') {
      const badTag = code.match(/\bh\(\s*'[A-Z][A-Za-z0-9_]*'/);
      if (badTag) {
        console.error(`FAILED   ${source}: capitalized string element ${badTag[0]} (use the component variable)`);
        failed = true;
        continue;
      }
    }

    try {
      const result = await terser.minify(code, {
        compress: { passes: 2 },
        mangle: true,
        format: { comments: /^!/ },
      });

      if (!result.code) {
        throw new Error('Empty output');
      }

      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.writeFileSync(targetPath, result.code + '\n');
      console.log(`BUILT    ${target} (${Buffer.byteLength(result.code)} bytes)`);
    } catch (error) {
      console.error(`FAILED   ${source}: ${error.message}`);
      failed = true;
    }
  }

  for (const [source, target] of cssTargets) {
    const sourcePath = path.join(root, source);
    const targetPath = path.join(root, target);

    if (!fs.existsSync(sourcePath)) {
      console.error(`MISSING  ${source}`);
      failed = true;
      continue;
    }

    const content = fs.readFileSync(sourcePath);
    if (content.length === 0) {
      console.error(`EMPTY    ${source}`);
      failed = true;
      continue;
    }

    fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    fs.writeFileSync(targetPath, content);
    console.log(`BUILT    ${target} (${content.length} bytes)`);
  }

  const required = [
    ...jsTargets.map(([, target]) => target),
    ...cssTargets.map(([, target]) => target),
  ];

  for (const relativePath of required) {
    const absolutePath = path.join(root, relativePath);
    if (!fs.existsSync(absolutePath)) {
      console.error(`MISSING  ${relativePath}`);
      failed = true;
      continue;
    }

    const size = fs.statSync(absolutePath).size;
    if (size === 0) {
      console.error(`EMPTY    ${relativePath}`);
      failed = true;
      continue;
    }

    console.log(`OK       ${relativePath} (${size} bytes)`);
  }

  if (failed) {
    console.error('\nBuild failed: sources or shipped assets are missing or invalid.');
    process.exit(1);
  }

  console.log('\nAll shipped assets are built and verified.');
}

main();
