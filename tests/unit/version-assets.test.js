const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { versionAssets } = require('../../scripts/version-assets');
test('asset versions follow content across nested pages and preserve external URLs', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'atlas-assets-'));
  try {
    fs.mkdirSync(path.join(root, 'modules'));
    fs.writeFileSync(path.join(root, 'app.js'), 'first');
    fs.writeFileSync(path.join(root, 'theme.css'), 'body {}');
    fs.writeFileSync(path.join(root, 'app.css'), '@import url("theme.css?v=old");');
    fs.writeFileSync(path.join(root, 'index.html'), '<script src="app.js?v=old"></script><link href="app.css"><script src="https://example.org/a.js?v=remote"></script>');
    fs.writeFileSync(path.join(root, 'modules/test.html'), '<script src="../app.js"></script>');
    versionAssets(root);
    assert.match(fs.readFileSync(path.join(root, 'app.css'), 'utf8'), /theme.css\?v=[a-f0-9]{16}/);
    const read = name => fs.readFileSync(path.join(root, name), 'utf8');
    const first = read('index.html');
    const jsVersion = first.match(/app.js\?v=([a-f0-9]+)/)[1];
    assert.match(read('modules/test.html'), new RegExp(jsVersion));
    assert.match(first, /https:\/\/example.org\/a.js\?v=remote/);
    versionAssets(root);
    assert.equal(read('index.html'), first);
    fs.writeFileSync(path.join(root, 'app.js'), 'second');
    versionAssets(root);
    assert.ok(!read('index.html').includes(jsVersion));
    assert.equal(read('index.html').match(/app.css\?v=([a-f0-9]+)/)[1], first.match(/app.css\?v=([a-f0-9]+)/)[1]);
    fs.writeFileSync(path.join(root, 'theme.css'), 'body { color: red; }');
    versionAssets(root);
    assert.notEqual(read('index.html').match(/app.css\?v=([a-f0-9]+)/)[1], first.match(/app.css\?v=([a-f0-9]+)/)[1]);
  } finally { fs.rmSync(root, { recursive: true, force: true }); }
});
