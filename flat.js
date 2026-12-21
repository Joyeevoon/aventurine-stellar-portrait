let sprite,paint,keyCache,lightingCache;const dust=Array.from({length:1100},()=>[Math.random(),Math.random(),Math.random()]);
function flatDraw(w,h,[cx,top,s,fade],[ox,oy]){
 const ctx=can.getContext('2d');ctx.setTransform(1,0,0,1,-ox,-oy);let grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#031026');grad.addColorStop(.55,'#073758');grad.addColorStop(1,'#078da9');ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);ctx.fillStyle='white';for(let [x,y,r] of dust){ctx.globalAlpha=.14+.57*r;ctx.fillRect(x*w,y*h,(.45+r*r)*h/820,(.45+r*r)*h/820)}ctx.globalAlpha=1;
 if(!sprite){sprite=document.createElement('canvas');sprite.width=3072;sprite.height=4052;paint=sprite.getContext('2d',{willReadFrequently:true})}
 const state=[...eyes,...fx,...pull,light,$('#base').checked,$('#baseV').value,$('#rim').checked,$('#rimV').value,+!!fade].map(v=>Math.round(v*100)).join();
 if(keyCache!==state){keyCache=state;const lightState=state.split(',').slice(-6).join();const full=lightingCache!==lightState;lightingCache=lightState;
 const [X,Y,W,H]=full?[0,0,3072,4052]:[1034,784,1000,780];const c=paint;c.save();c.resetTransform();c.beginPath();c.rect(X,Y,W,H);c.clip();c.setTransform(2,0,0,2,674,160);c.clearRect(-337,-80,1536,2460);c.drawImage(img,-337,-80,1536,2026);
 if(full&&desktopOutfit){c.save();c.resetTransform();c.clearRect(0,1920,3072,1072);c.drawImage(desktopLayers[0],0,1920);c.restore()}
 if(!desktopOutfit){c.save();c.resetTransform();c.clearRect(0,1480,3072,1720);c.drawImage(mobileLayers[0],0,1480);c.restore()}
 c.drawImage(detail,226,371,420,300);
 let a=c.getImageData(1034,784,1000,780),dest=c.createImageData(1000,780);const exp=new Float32Array(30000);for(let i=0;i<exp.length;i++)exp[i]=Math.exp(-i/1000);let lookup=(q)=>exp[q|0]||0;
 for(let j=0;j<780;j++){let y=j*.5+312;for(let i=0;i<1000;i++){let x=i*.5+180,dx=x-431,d=Math.abs(dx)-116;let q=lookup(((x-pull[0])**2+(y-pull[1])**2)*.13);let e=fx[0]*d*.38*lookup(d*d*.2+(y-360)**2*1.5)+fx[1]*(y-443)*lookup(d*d*.25+(y-419)**2*.73);let sy=Math.round(j-2*(e+q*pull[3])),sx=Math.round(i-2*q*pull[2]);let src=4*((sy<0||sy>=780||sx<0||sx>=1000)?j*1000+i:sy*1000+sx);let k=4*(j*1000+i);for(let l=0;l<4;l++)dest.data[k+l]=a.data[src+l]}}
 c.putImageData(dest,1034,784);c.restore();
 const map=passes[light];if(!map.channels){let temp=document.createElement('canvas');temp.width=1536;temp.height=2460;let g=temp.getContext('2d');g.drawImage(map,0,0);if(desktopOutfit)g.drawImage(desktopLayers[1+light],0,960);else g.drawImage(mobileLayers[1+light],0,740);map.channels=g.getImageData(0,0,1536,2460).data}
 const rgb=map.channels,im=c.getImageData(X,Y,W,H),data=im.data,[lit,shade,rim]=looks[light];
 const key=$('#base').checked?$('#baseV').value/77:0,edge=$('#rim').checked?$('#rimV').value/80:0,amb=[.52,.545,.675];
 for(let y=Y;y<Y+H;y++){const py=!desktopOutfit||y<2440?y>>1:1220+Math.floor((y-2440)/1.3);for(let x=X;x<X+W;x++){let i=((y-Y)*W+x-X)*4;if(!data[i+3])continue;let k=(py*1536+(x>>1))*4;let a=rgb[k]/255,b=rgb[k+1]*key*.84/255,d=rgb[k+2]*edge/255;
 for(let j=0;j<3;j++){let v=data[i+j],z=v*(amb[j]+key*(lit[j]+(shade[j]-lit[j])*a-amb[j]));z+=lit[j]*b*(1-.69*z/255)*v;data[i+j]=z+rim[j]*d*(255-.62*z)}if(fade&&py>=1445)data[i+3]*=1-ease(desktopOutfit?(py-1445)/105:(py-1480)/113)}}c.putImageData(im,X,Y);}
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.translate(cx,top+Math.sin(clock*1.69)*3*s);ctx.scale(s,s);if(!desktopOutfit){ctx.drawImage(sprite,0,0,3072,3200,-768,-25,1536,1600);return}ctx.drawImage(sprite,0,0,3072,2440,-768,-25,1536,1220);ctx.drawImage(sprite,0,2440,3072,1612,-768,1195,1536,1240);}
