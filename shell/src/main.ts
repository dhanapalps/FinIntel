import { loadManifest } from '@angular-architects/module-federation';

// Load remote URLs at runtime. Remote code is loaded only when its route opens.
loadManifest('assets/mf.manifest.json',true)
  .catch(error=>console.error('Unable to load the remote manifest.',error))
  .then(()=>import('./bootstrap'))
  .catch(console.error);
