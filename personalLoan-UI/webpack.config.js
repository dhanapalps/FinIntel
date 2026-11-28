const { withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');
const angularShared = require('./federation-shared.cjs');
module.exports = withModuleFederationPlugin({
  name: 'mfe1', exposes: { './Routes': './src/app/remote.routes.ts' },
  shared: angularShared()
});
