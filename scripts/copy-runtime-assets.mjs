// Serve pinned browser engines from this application's origin; no third-party CDN at runtime.
import { mkdir, copyFile, readFile } from 'node:fs/promises';
import path from 'node:path';
const root = process.cwd();
const copies = [
  { pkg: '@ffmpeg/core', version: '0.12.6', source: 'dist/esm', dest: 'ffmpeg-0.12.6', files: ['ffmpeg-core.js','ffmpeg-core.wasm'] },
  { pkg: '@ffmpeg/ffmpeg', version: '0.12.15', source: 'dist/esm', dest: 'ffmpeg-0.12.6', files: ['worker.js','const.js','errors.js'] },
  { pkg: 'pdfjs-dist', version: '5.4.296', source: 'build', dest: 'pdfjs-5.4.296', files: ['pdf.worker.min.mjs'] }
];
for (const entry of copies) {
  const pkgRoot=path.join(root,'node_modules',entry.pkg);
  const version=JSON.parse(await readFile(path.join(pkgRoot,'package.json'),'utf8')).version;
  if(version!==entry.version) throw Error('Unexpected runtime engine version: '+entry.pkg+' '+version);
  const target=path.join(root,'public','runtime-assets',entry.dest);
  await mkdir(target,{recursive:true});
  for(const file of entry.files) await copyFile(path.join(pkgRoot,entry.source,file),path.join(target,file));
}
console.log('Pinned media and PDF runtime assets ready.');
