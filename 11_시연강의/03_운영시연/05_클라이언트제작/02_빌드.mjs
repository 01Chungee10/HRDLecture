import * as esbuild from 'esbuild';
import {fileURLToPath} from 'node:url';
import {readFile,writeFile} from 'node:fs/promises';
const root=fileURLToPath(new URL('.',import.meta.url));
const target=new URL('../06_Supabase클라이언트.js',import.meta.url);
const result=await esbuild.build({absWorkingDir:root,entryPoints:['01_진입.js'],bundle:true,minify:true,format:'iife',globalName:'HRDSupabase',platform:'browser',target:['safari16'],write:false,legalComments:'eof'});
const built=result.outputFiles[0].contents;
if(process.argv.includes('--check')){
 const actual=await readFile(target);
 if(!actual.equals(built)){throw new Error('공개 클라이언트가 고정 소스 빌드와 다릅니다.');}
 console.log('PASS Supabase client bundle');
}else{await writeFile(target,built);console.log('Built Supabase client bundle',built.length);}
