// Stamp local script/style URLs with their contents, including generated nested pages.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
function versionAssets(root) {
  root = path.resolve(root);
  let count = 0;
  const hashes = new Map();
  const styling = new Set();
  function assetHash(asset) {
    if (hashes.has(asset)) return hashes.get(asset);
    if (asset.endsWith('.css') && !styling.has(asset)) {
      styling.add(asset);
      const css = fs.readFileSync(asset, 'utf8');
      const updated = css.replace(/url\((['"]?)([^)'"?]+\.css)(?:\?[^)'" ]*)?\1\)/g, (match, quote, url) => {
        if (/^(?:[a-z]+:|\/)/i.test(url)) return match;
        const dependency = path.resolve(path.dirname(asset), url);
        if (!dependency.startsWith(root + path.sep) || !fs.existsSync(dependency) || styling.has(dependency)) return match;
        return `url(${quote}${url}?v=${assetHash(dependency)}${quote})`;
      });
      if (updated !== css) fs.writeFileSync(asset, updated);
      styling.delete(asset);
    }
    const hash = crypto.createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0, 16);
    hashes.set(asset, hash);
    return hash;
  }
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) { visit(file); continue; }
      if (!file.endsWith('.html')) continue;
      const html = fs.readFileSync(file, 'utf8');
      const updated = html.replace(/\b(src|href)=(['"])([^'"?#]+\.(?:js|css))(?:\?[^'"#]*)?\2/g, (match, attr, quote, url) => {
        if (/^(?:[a-z]+:|\/\/)/i.test(url)) return match;
        const asset = path.resolve(url.startsWith('/') ? root : dir, url.replace(/^\//, ''));
        if (!asset.startsWith(root + path.sep) || !fs.existsSync(asset)) return match;
        assetHash(asset);
        count++;
        return `${attr}=${quote}${url}?v=${hashes.get(asset)}${quote}`;
      });
      if (updated !== html) fs.writeFileSync(file, updated);
    }
  }
  visit(root);
  return count;
}
if (require.main === module) console.log(`Versioned ${versionAssets(process.argv[2] || 'dist')} asset references.`);
module.exports = { versionAssets };
