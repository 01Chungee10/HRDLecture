import {build} from 'esbuild';
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const source=path.dirname(fileURLToPath(import.meta.url));
const guide=path.dirname(source);
const design=path.join(path.dirname(guide),'11_시연강의/08_디자인');
const check=process.argv.includes('--check');
const themeArgs=[
  path.join(source,'node_modules/@astryxdesign/cli/clients/cli/bin/astryx.mjs'),
  'theme','build','06_교원테마.ts','--out','07_교원테마.css',
  ...(check?['--check']:[]),
];
execFileSync(process.execPath,themeArgs,{cwd:source,stdio:'inherit'});
const jobs=[
  {entry:'01_앱.jsx',directory:guide,js:'22_스크롤앱.js',css:'23_스크롤앱.css'},
  {entry:'05_시연UI.jsx',directory:design,js:'06_AstryxUI.js',css:'07_AstryxUI.css'},
];
// The narrow option supports the isolated adapter workbench. CI's default check
// always covers the guide and the shared demonstration components together.
const selected=process.argv.includes('--demo-only')?jobs.slice(1):jobs;
const packages=new Set();
for(const job of selected) {
  const result=await build({
    absWorkingDir:source, entryPoints:[job.entry], bundle:true, minify:true,
    outfile:path.join(job.directory,job.js), write:false,
    format:'iife', platform:'browser', target:['es2020'], jsx:'automatic',
    define:{'process.env.NODE_ENV':'"production"'}, legalComments:'eof',
    loader:{'.woff2':'dataurl'}, charset:'utf8', metafile:true,
  });
  if(!check) await mkdir(job.directory,{recursive:true});
  for(const file of result.outputFiles) {
    const name=file.path.endsWith('.css')?job.css:job.js;
    const dest=path.join(job.directory,name);
    if(check) {
      const old=await readFile(dest);
      if(!old.equals(Buffer.from(file.contents))) throw new Error('Compiled asset differs: '+name);
    } else await writeFile(dest,file.contents);
    console.log((check?'VERIFIED ':'BUILT ')+name+' '+file.contents.length+' bytes');
  }
  if(!result.outputFiles.some(f=>f.path.endsWith('.css'))) throw new Error('Astryx CSS was not bundled: '+job.entry);
  for(const input of Object.keys(result.metafile.inputs).filter(p=>p.includes('node_modules/'))) {
    const parts=input.split('node_modules/').at(-1).split('/');
    packages.add(parts[0].startsWith('@')?parts.slice(0,2).join('/'):parts[0]);
  }
}
console.log('Bundled packages: '+[...packages].sort().join(', '));
