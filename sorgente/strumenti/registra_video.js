// Registra la pagina animata fotogramma per fotogramma (30 fps) in build/silent.mp4.
// Uso, dalla cartella sorgente:  node strumenti/registra_video.js
// Con la voce registrata: SCN2=scenedur-voce-registrata.json node ../sorgente/strumenti/registra_video.js
const {chromium}=require('playwright');const {spawn}=require('child_process');const path=require('path');
(async()=>{const FPS=30;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
if(process.env.SCN2){const d=require('fs').readFileSync(process.env.SCN2,'utf8');await p.addInitScript(`window.SCN2=${d};`);}
await p.goto('file://'+path.resolve('video.html')+'#capture');await p.waitForTimeout(800);const DUR=await p.evaluate(()=>TOTAL);
const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',''+FPS,'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-movflags','+faststart','build/silent.mp4'],{stdio:['pipe','inherit','inherit']});
for(let i=0;i<Math.ceil(FPS*DUR);i++){await p.evaluate(t=>renderAt(t),i/FPS);const buf=await p.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done');})();
