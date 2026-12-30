export const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
export const interpolate=(a,b,t)=>a+(b-a)*t;
export const smooth=(current,target,amount=.08)=>interpolate(current,target,amount);
export function pinchRatio(landmarks,width,height){
  const d=(a,b)=>Math.hypot((landmarks[a].x-landmarks[b].x)*width,(landmarks[a].y-landmarks[b].y)*height);
  if(!landmarks||landmarks.length<21)return null;
  const scale=Math.max(d(0,9),1);
  return clamp((d(4,8)/scale-.13)/1.35);
}
export function handTargets(result,width,height,swap=false){
  const targets={left:null,right:null};
  for(let i=0;i<(result.landmarks||[]).length;i++){
    const name=(result.handedness?.[i]?.[0]?.categoryName||result.handednesses?.[i]?.[0]?.categoryName||'').toLowerCase();
    if(name!=='left'&&name!=='right')continue;
    const key=swap?(name==='left'?'right':'left'):name;
    targets[key]=pinchRatio(result.landmarks[i],width,height);
  }
  return targets;
}
export function drawGarden(ctx,w,h,growth,bloom){
  const x=w*.5, bottom=h*.98,junction=[x,h*.79],tips=[[x-w*.20,h*.43],[x,h*.25],[x+w*.20,h*.42]],mid=[[x-w*.07,h*.66],[x,h*.53],[x+w*.07,h*.68]];
  const line=(p,q,progress,width=9)=>{if(progress<=0)return;ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(interpolate(p[0],q[0],progress),interpolate(p[1],q[1],progress));ctx.lineCap='round';ctx.lineWidth=width;ctx.strokeStyle='#81b974';ctx.stroke();ctx.lineWidth=width*.32;ctx.strokeStyle='#c5e29a';ctx.stroke();};
  function leaf(cx,cy,direction,size,alpha){if(alpha<=0)return;ctx.save();ctx.translate(cx,cy);ctx.scale(direction*alpha,alpha);ctx.rotate(-.22);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(size*.23,-size*.72,size*.83,-size*.76,size, -size*.22);ctx.bezierCurveTo(size*.57,size*.05,size*.23,size*.24,0,0);const grad=ctx.createLinearGradient(0,0,size,-size*.45);grad.addColorStop(0,'#497f50');grad.addColorStop(1,'#a4cf83');ctx.fillStyle=grad;ctx.fill();ctx.restore()}
  const main=clamp(growth/.48);line([x,bottom],junction,main,12);
  if(main>.5){leaf(x,h*.89,-1,w*.13,clamp((main-.5)/.5));leaf(x,h*.83,1,w*.13,clamp((main-.7)/.3))}
  const branches=clamp((growth-.48)/.52);
  tips.forEach((tip,i)=>{const t=clamp((branches-(i===1?.08:0))/(i===1?.92:1)),a=clamp(t*2),b=clamp((t-.5)*2);line(junction,mid[i],a,8);line(mid[i],tip,b,7);leaf(mid[i][0],mid[i][1],i===0?-1:1,w*.097,b);const open=bloom*clamp((t-.63)/.37);if(open<.02)return;drawFlower(ctx,tip[0],tip[1],Math.min(w,h)*.147,open)});
}
function drawFlower(ctx,x,y,r,open){
  ctx.save();ctx.translate(x,y);ctx.scale(open,open);const center=r*.30;ctx.shadowColor='#eec94b50';ctx.shadowBlur=15;
  for(let layer=0;layer<2;layer++)for(let i=0;i<18;i++){
    ctx.save();ctx.rotate(i*Math.PI*2/18+(layer?Math.PI/18:0));const len=r*(layer?.86:1.08),width=r*(layer?.185:.22);
    const g=ctx.createLinearGradient(0,center,0,len);g.addColorStop(0,layer?'#d9a83a':'#d39826');g.addColorStop(.58,layer?'#ffe16d':'#f2ba41');g.addColorStop(1,'#ffec9c');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(0,center*.65);ctx.bezierCurveTo(-width,len*.49,-width,len*.9,0,len);ctx.bezierCurveTo(width,len*.9,width,len*.49,0,center*.65);ctx.fill();ctx.restore();
  }
  ctx.shadowBlur=0;const d=ctx.createRadialGradient(-center*.2,-center*.25,0,0,0,center);d.addColorStop(0,'#9f6f3a');d.addColorStop(.7,'#68421e');d.addColorStop(1,'#3b2c1e');ctx.fillStyle=d;ctx.beginPath();ctx.arc(0,0,center,0,Math.PI*2);ctx.fill();
  for(let i=0;i<105;i++){const phi=i*2.399963,rr=Math.sqrt(i/105)*center*.85;ctx.fillStyle=i%2?'#c2944d55':'#e1ac6250';ctx.beginPath();ctx.arc(Math.cos(phi)*rr,Math.sin(phi)*rr,r*.019,0,Math.PI*2);ctx.fill()}
  ctx.restore()
}
