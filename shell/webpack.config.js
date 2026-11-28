const { withModuleFederationPlugin } = require('@angular-architects/module-federation/webpack');
const angularShared = require('./federation-shared.cjs');
module.exports = withModuleFederationPlugin({
  name: 'finintelShell', remotes: {},
  shared: angularShared()
});
