// license-webpack-plugin 4 fails on webpack 5.112 federation synthetic modules.
// Keep notices by collecting the installed packages' actual license files.
// Including build dependencies is conservative and avoids omitting shared code.
import fs from 'node:fs';
import path from 'node:path';

const root=process.cwd();
const output=path.resolve(root,process.argv[2] ?? 'dist');
if(!output.startsWith(root+path.sep)) throw new Error('Output must stay in the project directory.');
const lock=JSON.parse(fs.readFileSync(path.join(root,'package-lock.json'),'utf8'));
const sections=[];
for(const relative of Object.keys(lock.packages).sort()) {
  if(!relative.startsWith('node_modules/')) continue;
  const directory=path.resolve(root,relative);
  if(!directory.startsWith(path.join(root,'node_modules')+path.sep)) continue;
  const metadata=path.join(directory,'package.json');
  if(!fs.existsSync(metadata)) continue;
  const pkg=JSON.parse(fs.readFileSync(metadata,'utf8'));
  const files=fs.readdirSync(directory,{withFileTypes:true})
    .filter(file=>file.isFile() && /^(licen[cs]e|notice|copying)([.\-_]|$)/i.test(file.name));
  const licenses=files.map(file=>`${file.name}\n${fs.readFileSync(path.join(directory,file.name),'utf8')}`);
  sections.push(`${pkg.name} ${pkg.version}\nLicense: ${typeof pkg.license==='string' ? pkg.license : JSON.stringify(pkg.license ?? 'See package source')}\n${licenses.join('\n\n')}`);
}
fs.mkdirSync(output,{recursive:true});
fs.writeFileSync(path.join(output,'THIRD_PARTY_NOTICES.txt'),
  `FinIntel third-party package notices\nIncludes runtime and build dependencies.\n\n${sections.join('\n\n'+'='.repeat(80)+'\n\n')}`);
console.log(`Wrote third-party notices for ${sections.length} installed packages.`);
