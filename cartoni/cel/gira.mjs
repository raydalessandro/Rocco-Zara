// node gira.mjs <uscita.mp4> <audio.wav> [da] [a] — due lavoratori, un pezzo ciascuno, poi si cuce
import {createRequire} from 'module';import {spawn,execFileSync} from 'child_process';import {writeFileSync,renameSync} from 'fs';import {dirname,resolve} from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire('/')(process.env.PLAYWRIGHT_MODULE||'/opt/npm-tools/node_modules/playwright');
const [,,out,wav,da='0',a='48.95']=process.argv,FPS=24,N=2,F0=Math.round(da*FPS),F1=Math.round(a*FPS),qui=dirname(fileURLToPath(import.meta.url));
const pezzo=async n=>{const f0=F0+Math.floor((F1-F0)*n/N),f1=F0+Math.floor((F1-F0)*(n+1)/N),file=`${out}.${n}.mp4`;
 const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome'}),p=await b.newPage();await p.goto('file://'+resolve(qui,'scena.html'));await p.waitForFunction('window.pronto===true',null,{timeout:180000});
 const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',''+FPS,'-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',file],{stdio:['pipe','inherit','inherit']});
 for(let f=f0;f<f1;f++){const u=await p.evaluate(t=>{disegna(t);return document.getElementById('c').toDataURL('image/jpeg',.93)},f/FPS);if(!ff.stdin.write(Buffer.from(u.slice(23),'base64')))await new Promise(r=>ff.stdin.once('drain',r))}
 ff.stdin.end();await new Promise((r,j)=>ff.on('close',c=>c?j(c):r()));await b.close();return file};
const T=Date.now(),L=await Promise.all([0,1].map(pezzo));writeFileSync(out+'.txt',L.map(f=>`file '${resolve(f)}'`).join('\n'));
execFileSync('ffmpeg',['-v','error','-y','-f','concat','-safe','0','-i',out+'.txt','-ss',da,'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',out]);
console.log('girato in',((Date.now()-T)/1000).toFixed(0)+'s');
