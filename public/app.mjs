import {clamp, smooth, handTargets, drawGarden} from './engine.mjs';
const $=id=>document.getElementById(id), canvas=$('garden'), ctx=canvas.getContext('2d'), video=$('camera');
const growth=$('growth'), bloom=$('bloom'), activate=$('activate'), manual=$('manual'), status=$('status'), detected=$('detected'), modelLabel=$('mode-label'), swap=$('swap');
let targetGrowth=.82,targetBloom=.75,shownGrowth=.82,shownBloom=.75,stream=null,tracker=null,wantCamera=false,requestId=0,lastVideo=-1,lastDetection=0;
let isCamera=false;
function updateMeters(){growth.value=Math.round(targetGrowth*100);bloom.value=Math.round(targetBloom*100);$('growth-value').value=growth.value+'%';$('bloom-value').value=bloom.value+'%'}
function setValues(g,b){targetGrowth=clamp(g);targetBloom=clamp(b);updateMeters()}
function setMode(camera){isCamera=camera;manual.setAttribute('aria-pressed',String(!camera));activate.setAttribute('aria-pressed',String(camera));growth.disabled=camera;bloom.disabled=camera;modelLabel.textContent=camera?'Live AR':'Manual mode';modelLabel.classList.toggle('live',camera);activate.textContent=camera?'Camera on':'Enable camera';detected.textContent=camera?'Show your hands':'Camera off'}
function stopCamera(message='Manual controls are ready.'){requestId++;wantCamera=false;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;setMode(false);activate.disabled=false;status.textContent=message}
async function startCamera(){
  if(wantCamera||isCamera)return;wantCamera=true;const id=++requestId;activate.disabled=true;status.textContent='Loading the hand-tracking model… you can switch back to manual at any time.';
  if(!navigator.mediaDevices?.getUserMedia){stopCamera('Camera access requires a supported browser and HTTPS. Manual mode is available.');return}
  try{
    if(!tracker){
      const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
      const {HandLandmarker, FilesetResolver}=await import(base+'/vision_bundle.mjs');
      const vision=await FilesetResolver.forVisionTasks(base+'/wasm');
      const options={baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'CPU'},runningMode:'VIDEO',numHands:2,minHandDetectionConfidence:.55,minHandPresenceConfidence:.55,minTrackingConfidence:.55};
      tracker=await HandLandmarker.createFromOptions(vision,options);
    }
    if(id!==requestId)return;status.textContent='Allow camera access to use hand gestures.';
    const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:1040},height:{ideal:650}},audio:false});
    if(id!==requestId){acquired.getTracks().forEach(t=>t.stop());return}
    stream=acquired;video.srcObject=stream;await video.play();if(id!==requestId)return;lastVideo=-1;lastDetection=0;setMode(true);activate.disabled=false;status.textContent='Camera is running. Open your left hand to grow the stems and your right hand to bloom.';stream.getVideoTracks()[0]?.addEventListener('ended',()=>stopCamera('Camera disconnected. Manual mode is ready.'));
  }catch(err){if(id===requestId)stopCamera(err.name==='NotAllowedError'?'Camera access was declined. Use manual controls or enable permission and try again.':'Could not start camera or load the model. Use manual controls, or retry on another connection.')}
}
activate.addEventListener('click',startCamera);manual.addEventListener('click',()=>stopCamera());
growth.addEventListener('input',()=>setValues(Number(growth.value)/100,targetBloom));
bloom.addEventListener('input',()=>setValues(targetGrowth,Number(bloom.value)/100));
$('reset').addEventListener('click',()=>{if(wantCamera||isCamera)stopCamera('Garden reset. Manual mode is ready.');setValues(0,0)});
$('full').addEventListener('click',()=>{if(wantCamera||isCamera)stopCamera('Manual mode.');setValues(1,1)});
$('snapshot').addEventListener('click',()=>{canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='sunflower-garden.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent='Image saved to your downloads.'},'image/png')});
function background(w,h){
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,'#354a32');g.addColorStop(.58,'#283e2b');g.addColorStop(1,'#17271e');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
  const light=ctx.createRadialGradient(w*.7,h*.12,5,w*.7,h*.12,w*.66);light.addColorStop(0,'#d9cf7a26');light.addColorStop(1,'#e5d18a00');ctx.fillStyle=light;ctx.fillRect(0,0,w,h);
  ctx.fillStyle='#99b88e15';for(let i=0;i<26;i++){const x=((i*137.7)%w),y=((i*91.73)%h);ctx.beginPath();ctx.arc(x,y,3+i%5,0,Math.PI*2);ctx.fill()}
  ctx.fillStyle='#172a20';ctx.beginPath();ctx.ellipse(w*.5,h*1.08,w*.76,h*.22,0,0,2*Math.PI);ctx.fill();
}
function draw(t){
  const w=canvas.width,h=canvas.height;
  if(isCamera && video.readyState>=2){
    if(t-lastDetection>75 && video.currentTime!==lastVideo){
      lastVideo=video.currentTime;lastDetection=t;
      try{const result=tracker.detectForVideo(video,t);const targets=handTargets(result,video.videoWidth,video.videoHeight,swap.checked);if(targets.left!==null)targetGrowth=targets.left;if(targets.right!==null)targetBloom=targets.right;detected.textContent=targets.left!==null&&targets.right!==null?'2 hands detected':targets.left!==null?'Left hand detected':targets.right!==null?'Right hand detected':'Show your hands';updateMeters()}catch{stopCamera('Hand tracking stopped. Manual controls are ready.')}
    }
    if(isCamera){const scale=Math.max(w/video.videoWidth,h/video.videoHeight);const vw=video.videoWidth*scale,vh=video.videoHeight*scale;ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(video,(w-vw)/2,(h-vh)/2,vw,vh);ctx.restore();ctx.fillStyle='#17271e24';ctx.fillRect(0,0,w,h)}else background(w,h);
  }else background(w,h);
  const amount=matchMedia('(prefers-reduced-motion: reduce)').matches?1:.085;
  shownGrowth=smooth(shownGrowth,targetGrowth,amount);shownBloom=smooth(shownBloom,targetBloom,amount);
  drawGarden(ctx,w,h,shownGrowth,shownBloom);requestAnimationFrame(draw)
}
addEventListener('pagehide',()=>stopCamera());updateMeters();requestAnimationFrame(draw);
