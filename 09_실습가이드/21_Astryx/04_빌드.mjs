import {build} from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const source=path.dirname(fileURLToPath(import.meta.url));
const guide=path.dirname(source);
const check=process.argv.includes('--check');
const result=await build({
  absWorkingDir:source, entryPoints:['01_앱.jsx'], bundle:true, minify:true,
  outfile:path.join(guide,'22_스크롤앱.js'), write:false,
  format:'iife', platform:'browser', target:['es2020'], jsx:'automatic',
  define:{'process.env.NODE_ENV':'"production"'}, legalComments:'eof',
  loader:{'.woff2':'dataurl'}, charset:'utf8', metafile:true,
});
for(const file of result.outputFiles) {
  const name=file.path.endsWith('.css')?'23_스크롤앱.css':'22_스크롤앱.js';
  const dest=path.join(guide,name);
  if(check) {
    const old=await readFile(dest);
    if(!old.equals(Buffer.from(file.contents))) throw new Error('Compiled asset differs: '+name);
  } else await writeFile(dest,file.contents);
  console.log((check?'VERIFIED ':'BUILT ')+name+' '+file.contents.length+' bytes');
}
if(!result.outputFiles.some(f=>f.path.endsWith('.css'))) throw new Error('Astryx CSS was not bundled');
const packages=[...new Set(Object.keys(result.metafile.inputs).filter(p=>p.includes('node_modules/')).map(p=>{const x=p.split('node_modules/').at(-1).split('/');return x[0].startsWith('@')?x.slice(0,2).join('/'):x[0];}))].sort();
console.log('Bundled packages: '+packages.join(', '));
