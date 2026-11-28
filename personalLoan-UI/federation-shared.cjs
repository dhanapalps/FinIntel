const fs = require('node:fs');
const path = require('node:path');
const { share } = require('@angular-architects/module-federation/webpack');

module.exports = function angularShared() {
  const common = { singleton: true, strictVersion: true, requiredVersion: 'auto' };
  const shared = share({
    '@angular/core': { ...common },
    '@angular/common': { ...common },
    '@angular/router': { ...common },
    '@angular/forms': { ...common },
    '@angular/platform-browser': { ...common },
    rxjs: { ...common }
  });
  // Angular 21 public entry points import private relative chunks. Sharing only
  // the public entries can duplicate their injection context across containers.
  for (const pkg of ['core', 'common', 'router', 'forms', 'platform-browser']) {
    const metadata = require.resolve(`@angular/${pkg}/package.json`);
    const version = JSON.parse(fs.readFileSync(metadata, 'utf8')).version;
    const folder = path.join(path.dirname(metadata), 'fesm2022');
    for (const file of fs.readdirSync(folder)) {
      if (!file.startsWith('_') || !file.endsWith('.mjs')) continue;
      const absolute = path.join(folder, file);
      shared[absolute] = {
        singleton: true, strictVersion: true, requiredVersion: version, version,
        import: absolute, shareKey: `finintel-angular-internals/${pkg}/${file}`
      };
    }
  }
  return shared;
};