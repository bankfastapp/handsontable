import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { basename } from 'node:path';
import test from 'node:test';
import { globSync } from 'glob';
import themes from '../../.config/themes-development.js';
import classic from '../../.config/styles-classic-production.js';
import production from '../../.config/production.js';

test('theme paths stay relative to the project and classic CSS can load', () => {
  const [{ entry }] = themes.create({});

  assert.ok(entry.main && entry.horizon);

  for (const path of Object.values(entry)) {
    assert.match(path, /^\.\/src\/styles\/themes\//);
    assert.ok(existsSync(path));
  }
  assert.ok(classic.create({})[0].entry['handsontable.full.min']);
});

test('full builds copy each vendor asset once, preserving filenames and extensions', () => {
  const outputPaths = () => {
    const [, full] = production.create({});
    const copy = full.plugins.find(plugin => plugin.constructor.name === 'CopyPlugin');
    const paths = new Set();

    for (const { from, to } of copy.patterns) {
      const files = globSync(from);

      assert.ok(files.length > 0, from);

      for (const file of files) {
        const destination = to.replace('[name][ext]', basename(file));

        assert.ok(!paths.has(destination), destination);
        paths.add(destination);
      }
    }

    return paths;
  };
  const assets = outputPaths();

  assert.ok(assets.has('dompurify/purify.js.map'));
  assert.ok(assets.has('moment/LICENSE'));
  assert.ok(assets.has('numbro/languages.min.js'));
  assert.ok(!assets.has('moment/locale/moment.js'));
  assert.deepEqual(outputPaths(), assets);
});
