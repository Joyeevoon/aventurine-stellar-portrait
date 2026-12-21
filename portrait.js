// Shared facial layers for both renderers. Coordinates are in the original portrait.
const detail=document.createElement('canvas');detail.width=840;detail.height=600;
const pen=detail.getContext('2d');let lastDetail='',rev=0,winkStart=-1e4;
const ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
function blinkAt(ms){if(mood!==5)return 0;const a=ms-winkStart;return ease((a-50)/155)*(1-ease((a-518)/238))}
// Sample the painted eyes, keeping the lower lash line anchored. Each
// profile gives the lid boundaries at four-unit horizontal intervals.
const apertures=[
 {left:273,top:[428,426,425,424,423.6,423.2,422.8,422.4,422.3,422,422,422,422.2,422.5,423,423.6,424,425,426,429],bottom:[439,443,446,447.5,448.5,448.6,448.5,448.4,448,447.4,446.9,446.2,445.6,445,444.7,444.6,444.5,444.4,444.4,444]},
 {left:503,top:[429,427,426,424.8,424,423,422,421,420.4,419.8,419.5,419.3,419,418.9,419,419,419.1,419.5,420,421,422,422.8,424],bottom:[438,440,441,441.4,441.4,441.4,441.5,441.6,441.8,442,442.4,442.7,443,443.6,444,444.4,444.8,445,445,444.7,444,442,439]}
];
// A single moving iris disk contains the painted pupil and both rings.
// Continue the occluded arc below the painted opening, never sampling the lash.
function irisDisk(eye,W){
 const pixels=new Uint8ClampedArray(112*122*3),right=eye.left===503;
 const cx=right?88:87,cy=right?12:18;
 for(let j=0;j<122;j++)for(let i=0;i<112;i++){
  const x=i-56,y=j-61,r=Math.hypot(x/54.4,y/57);
  const col=Math.round(cx+x), [top,base]=eye.bands[col];
  const row=Math.max(Math.ceil(top+1),Math.min(Math.floor(base-3),cy+y));
  const edge=ease((r-.76)/.16), fade=ease((cy+y-base+6)/7);
  const inner=right?[255,193,244]:[255,181,245],outer=right?[135,63,91]:[108,48,79];
  const shadow=ease((top+17-row)/5);
  for(let n=0;n<3;n++){
   const pigment=eye.src[4*(row*W+col)+n]*(1+shadow*[.19,.27,.17][n]);
   const arc=inner[n]*(1-edge)+outer[n]*edge;
   pixels[3*(j*112+i)+n]=pigment*(1-fade)+arc*fade;
  }
 }
 return pixels;
}
function lookUp(c,eye,rise){
 // The upper lid travels a fraction of the globe's rotation. The lower lid stays put.
 const W=(eye.top.length-1)*8,H=148,X=(eye.left-226)*2,Y=(378-371)*2;
 if(!eye.lift)eye.lift=c.createImageData(W,H);
 const data=eye.lift.data,topRows=76;
 const first=eye.upper||(eye.upper=c.getImageData(X,Y,W,topRows).data);
 const strength=Math.min(1,rise/6),lift=8.4*strength;
 const wink=eye.left===503?1-ease(fx[4]):1;
 if(wink===0)return;
 const disk=eye.disk||(eye.disk=irisDisk(eye,W));
 const right=eye.left===503,dx=(right?88:87)+eyes[0]*1.38;
 const dy=topRows+(right?12:18)-24.3*strength*wink;
 const turn=ease(strength/.17)*wink;
 for(let x=0;x<W;x++){
  const [a,b]=eye.bands[x], u=x/(W-1);
  const shape=ease(u/.33)*ease((1-u)/.31)*wink;
  const top=topRows+a, bottom=topRows+b;
  for(let y=0;y<H;y++){
   const t=(y-top)/(bottom-top);
   const lid=ease((y-top+70)/54);
   const movement=shape*lift*lid*(1-ease(t/.75));
   const srcY=Math.min(H-1,y+movement),iy=Math.floor(srcY),f=srcY-iy;
   const p=4*(iy*W+x),out=4*(y*W+x),step=W*4;
   for(let n=0;n<4;n++){
    const a0=iy<topRows?first[p+n]:eye.dst.data[p-first.length+n];
    const a1=f===0?a0:(iy+1<topRows?first[p+step+n]:eye.dst.data[p+step-first.length+n]);
    data[out+n]=a0+f*(a1-a0);
   }
   const fromLash=y-top+shape*lift;
   if(fromLash<=0||y>=bottom)continue;
   const opacity=turn*ease(fromLash/2)*ease((bottom-y)/1.7)*ease(Math.min(x,W-1-x)/8);
   const relX=x-dx,relY=y-dy;
   const r=Math.hypot(relX/54.4,relY/57),alpha=1-ease((r-.978)/.038);
   const shadow=1-ease((fromLash-10)/5);
   const ix=Math.floor(relX+56),diskY=Math.floor(relY+61),tx=relX+56-ix,ty=relY+61-diskY;
   for(let n=0;n<3;n++){
    const white=[255,252,250][n]*(1-shadow*[.2,.24,.19][n]);
    let color=white;
    if(alpha>0){
     const p=(diskY*112+ix)*3+n;
     const upper=disk[p]*(1-tx)+disk[p+3]*tx,lower=disk[p+336]*(1-tx)+disk[p+339]*tx;
     const shade=1-shadow*[.21,.31,.19][n];
     color+=alpha*((upper*(1-ty)+lower*ty)*shade-white);
    }
    data[out+n]+=opacity*(color-data[out+n]);
   }
  }
 }
 c.putImageData(eye.lift,X,Y);
}
function followPaint(c,eye){
 const dx=eyes[0]*.69,dy=Math.max(0,eyes[1])*.60;
 const rise=Math.max(0,-eyes[1]);
 if(Math.abs(dx)+dy+rise<.01)return;
 const W=(eye.top.length-1)*8,H=72,X=(eye.left-226)*2,Y=(416-371)*2;
 if(!eye.src){eye.src=c.getImageData(X,Y,W,H).data;eye.dst=c.createImageData(W,H);
  eye.bands=Array.from({length:W},(_,i)=>{const j=i>>3,f=(i%8+.5)/8,line=a=>2*(a[j]*(1-f)+a[j+1]*f-416)-.5;return [line(eye.top),line(eye.bottom)]});}
 const src=eye.src,dst=eye.dst.data;dst.set(src);
 if(Math.abs(dx)+dy>=.01)for(let i=1;i<W-1;i++){
  const [a,b]=eye.bands[i],edge=ease(Math.min(i,W-1-i)/10);
  const room=dx>0?i:W-1-i,delta=2*Math.abs(dx);
  const sx=i-Math.sign(dx)*Math.min(delta,room*.78)*ease(room/(delta+7));
  const j=Math.floor(sx),f=sx-j,A=eye.bands[j],B=eye.bands[j+1];
  const top=A[0]*(1-f)+B[0]*f,base=A[1]*(1-f)+B[1]*f;
  for(let k=Math.ceil(a);k<b;k++){
   const t=(k-a)/(b-a),travel=dy>0?t:1-t;
   const v=t-2*dy/(b-a)*ease(travel/.32);
   const sy=Math.max(top+1,Math.min(base-1.65,top+v*(base-top))),row=Math.floor(sy),w=sy-row;
   const ix=j,fraction=f;
   const p=4*(row*W+ix),q=p+W*4,r=4*(k*W+i),mix=edge*ease(Math.min(k-a,b-k)/2);
   for(let n=0;n<3;n++){
    const up=src[p+n]*(1-fraction)+src[p+n+4]*fraction,lo=src[q+n]*(1-fraction)+src[q+n+4]*fraction;
    dst[r+n]+=mix*(up*(1-w)+lo*w-src[r+n]);
   }
  }
 }
 if(rise>0)lookUp(c,eye,rise);
 else c.putImageData(eye.dst,X,Y);
}
function drawFace(){
 const state=[...eyes,...fx].map(v=>Math.round(v*200)).join();if(state===lastDetail)return;lastDetail=state;rev++;
 const c=pen;c.setTransform(2,0,0,2,-452,-742);c.drawImage(img,0,0,3072,2440,-337,-80,1536,1220);
 const path=(d,color,stroke=0)=>{let p=new Path2D(d);if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke(p)}else{c.fillStyle=color;c.fill(p)}};
 const grad=(x,y,u,v,stops)=>{let g=c.createLinearGradient(x,y,u,v);stops.forEach(([t,k])=>g.addColorStop(t,k));return g};
 const w=fx[4];
 for(const eye of apertures)followPaint(c,eye);
 if(w>.0001){
  // Only clear the visible skin under the brow; bangs remain in front.
  c.save();c.clip(new Path2D('M483 403 Q527 373 597 387 Q594 431 586 454 L486 453Z'));
  const skin=grad(0,384,0,454,[[0,'#feece6'],[.56,'#fce2db'],[1,'#ffede8']]);
  // Keep the lower part of the iris in place as the upper lid travels down.
  const f=(a,b)=>a+(b-a)*w;
  const upper=`M490 ${f(426,439)} C519 ${f(400,425)} 557 ${f(397,430)} 598 ${f(406,417)}`;
  const lower=`M494 ${f(434,439)} C516 ${f(445,426)} 568 ${f(449,430)} 596 ${f(440,418)}`;
  path(lower+' L599 459 L482 459 L482 432Z',skin);
  c.globalAlpha=1-.73*w;path(`M506 ${f(442,438)} Q545 ${f(445,437)} 577 ${f(445,431)} Q552 ${f(443,435)} 506 ${f(442,438)}`,'#b47368');c.globalAlpha=1;
  path(upper+' L605 379 L477 379 L477 444Z',skin);
  c.globalAlpha=.87-.28*w;path(`M492 ${410+14*w} Q516 ${380+25*w} 594 ${399+15*w} Q519 ${384+25*w} 492 ${410+14*w}`,'#b97565');
  c.globalAlpha=1;
  const ink=grad(491,0,600,0,[[0,'#a26656'],[.28,'#723e38'],[.76,'#5c3032'],[1,'#8f5045']]);
  path(`${upper} L${f(600,580)} ${f(424,426)} L${f(599,589)} ${f(424,424)} C557 ${f(413,438)} 522 ${f(410,429)} 490 ${f(436,439)} L498 ${f(423,435)}Z`,ink);
  c.restore();
  c.save();c.clip(new Path2D('M615 405 L631 412 L629 419 L605 444 Q611 427 615 405Z'));path('M600 400 L636 400 L637 448 L600 448Z',skin);path(`M606 ${408+14*w} L${628-7*w} ${414+1*w} L601 ${436-6*w}Z`,'#9a5040');c.restore();
 }
 // Mouth: custom tapered Bezier contours, never distort the surrounding chin.
 let down=fx[2],tilt=fx[3],happy=fx[6];let strength=Math.min(1,Math.abs(down)+tilt+happy);
 if(strength>.001){c.save();c.globalAlpha=strength;
  const erase=grad(0,603,0,643,[[0,'#fcebe400'],[.24,'#fcebe4'],[.66,'#fceae4'],[1,'#fae6dd00']]);c.fillStyle=erase;c.fillRect(368,603,132,40);
  const mid=432,half=54-12*down+6*tilt+4*happy,yl=617+4*down-2*happy+1.8*tilt,yr=615+6*down-2*happy-9*tilt,ym=623-6*down+3.4*happy+1.6*tilt;
  const a=mid-half,b=mid+half;
  const line=`M${a} ${yl} C${a+18} ${ym-1} ${b-26} ${ym+1.6*tilt} ${b} ${yr}`;
  const lip=grad(a,0,b,0,[[0,'#884942'],[.18,'#a96455'],[.49,'#cc907b'],[.8,'#a96254'],[1,'#753c34']]);
  c.shadowColor='#cd74624d';c.shadowBlur=8;path(line+` C${b-23} ${ym+3+3*tilt} ${a+15} ${ym+1.3} ${a} ${yl}`,lip);c.shadowBlur=0;path(line,lip,1.32);
  path(`M412 ${ym+7} q19 1 39 -1 q-18 3 -39 1`,'#fff9efae');c.restore();}
}
// Lighting studies: festivities / Blender-StellarToon (Goo Engine)
// https://github.com/festivities/Blender-StellarToon — independent portrait-space passes.
const looks=[
 [[.995,.979,.975],[.59,.64,.83],[.38,.83,1]],
 [[1.035,.938,.843],[.58,.43,.63],[1,.64,.28]],
 [[.935,.966,1.016],[.38,.53,.83],[.41,.84,1]],
 [[1.025,.936,.948],[.65,.45,.67],[1,.52,.72]],
 [[.934,1.005,.991],[.44,.424,.735],[.35,1,.89]],
 [[1.038,.997,.9],[.69,.494,.49],[1,.874,.46]]
];
const passes=looks.map((_,i)=>{let im=new Image();im.src=`pass${i}.webp`;return im});
