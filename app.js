const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];let can=$('canvas');
const dict={zh:['表情 灯光 触感','浅笑 委屈 微笑 不悦 坏笑 眨单眼','月白 晚霞 冰蓝 玫瑰 极光 鎏金','软糯 果冻 弹力','视线跟随','基础光','边缘光','隐藏 / 显示','重置','8K 拍照','拖动脸颊，松手回弹','正在渲染 8K …','此设备无法导出 8K','请开启 WebGL 2 后刷新','拉伸幅度'],en:['Mood Light Touch','Soft Upset Smile Stern Smirk Wink','Pearl Dusk Ice Rose Aurora Gold','Mochi Jelly Spring','Follow gaze','Key','Rim','Show / hide','Reset','8K shot','Pull a cheek and let go','Rendering 8K …','8K unavailable on this device','Please enable WebGL 2 and reload','Stretch']};
const lang=(new URLSearchParams(location.search).get('lang')||'en').split('-')[0],t=dict[lang]||dict.en;document.documentElement.lang=dict[lang]?lang:'en';const labels=i=>t[i].split(' ');
const icon=d=>`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`,icons=['M3 8V3H8M16 3H21V8M21 16V21H16M8 21H3V16','M4 10A8 8 0 1 1 5 17M4 4V10H10','M2 7H7L9 4H15L17 7H22V20H2Z M16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13','M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M8 10V11M16 10V11M8 15Q12 19 16 15','M17 12A5 5 0 1 1 7 12A5 5 0 1 1 17 12M12 1V4M12 20V23M1 12H4M20 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4','M8 14V5Q10 2 12 5V11Q13 8 15 11Q17 9 18 12Q21 11 21 14L19 21H9L3 13Q3 10 8 14M4 8Q2 1 10 1'];
const moodIcon=i=>icon('M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12 '+['M8 9V11M16 9V11M9 15Q12 17 15 15','M6 9L10 7M14 7L18 9M8 11V12M16 11V12M9 17Q12 14 15 17','M6 11Q8 7 10 11M14 11Q16 7 18 11M8 15Q12 20 16 15','M6 8L10 10M14 10L18 8M8 11V12M16 11V12M9 17Q12 15 15 17','M6 10H10M14 10L18 8M8 10V11M16 10V11M8 16Q14 18 17 13','M8 9V11M14 11Q16 8 18 11M9 15Q13 19 16 14'][i]);
let mood=0,light=0,soft=1,tab=0,clean=false,ready=false,busy=false;
const faces=[[0,0,0,0,0,0,0],[.72,-.12,1,0,0,.053,0],[0,-.14,0,0,0,.045,1],[-.79,-.18,.92,0,0,0,0],[-.27,-.10,0,1,0,.025,0],[.03,-.04,0,.38,0,.06,.5]];
const sw=(id,i,v)=>`<label class="switch"><input id="${id}" type=checkbox checked>${t[i]}${v?`<input type=range id="${id}V" aria-label="${t[i]}" value="${v}">`:''}</label>`;
$('nav').innerHTML=icons.slice(0,3).map((d,i)=>`<button title="${t[i+7]}">${icon(d)}${i==2?t[9]:''}</button>`).join('');$('footer').innerHTML=icon(icons[5])+t[10];
$('#tabs').innerHTML=labels(0).map((s,i)=>`<button>${icon(icons[i+3])}${s}</button>`).join('');
$('main').innerHTML=labels(0).map((s,i)=>`<section><h3>${icon(icons[3+i])}${s}<span>${['EXPRESSION','LIGHTING','ELASTICITY'][i]}</span><em></em></h3><div class="${i?'row':'grid'}">${labels(i+1).map((n,j)=>`<button title="${n}" class="${i===1?'orb':''}">${i===1?`<i style="background:radial-gradient(circle at 32% 22%,white,${['#c3eaff,#5f7daa','#ffb167,#a34875','#74caff,#2443be','#ff95b9,#932884','#55eadc,#9551ea','#ffdd6a,#b16c25'][j]})"></i>`:(i?'':moodIcon(j))+n}</button>`).join('')}</div>${[sw('track',4),sw('base',5,77)+sw('rim',6,70),`<label class="switch">${t[14]}<input id="stretch" type=range min=30 max=100 value=77></label>`][i]}</section>`).join('');
function refresh(){ $('body').classList.toggle('clean',clean);$$('section').forEach((el,i)=>{el.classList.toggle('open',i===tab);el.querySelector('em').textContent=labels(i+1)[[mood,light,soft][i]];el.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('on',j===[mood,light,soft][i]);b.onclick=()=>{if(i===0){mood=j;if(j===5)winkStart=clock*1000;}else if(i===1)light=j;else soft=j;refresh()}})});$$('#tabs button').forEach((b,i)=>{b.classList.toggle('on',i===tab);b.onclick=()=>{tab=i;refresh()}})}refresh();
const msg=s=>{$('output').textContent=s;$('output').hidden=!s};let gl=null,pr,un,set,indices,checkGL=true,firstFrame=false,failed=false;const zh=lang==='zh';
function initGL(){gl=can.getContext('webgl2',{alpha:false,antialias:false});if(!gl)return;if(gl.getParameter(gl.MAX_TEXTURE_SIZE)<4052)throw Error('Texture size unsupported');
pr=gl.createProgram();[vertex,fragment].forEach((s,i)=>{let sh=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(pr,sh)});gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
// Keep the facial grid dense and add 66 rings down to the bottom of the sash.
const points=[-1,-1,1,-1,-1,1,1,1];indices=[];for(let j=0;j<=310;j++)for(let i=0;i<=204;i++){points.push(i*1536/204-337,j<=244?j*5-80:1140+(j-244)*1240/66);let a=4+j*205+i;if(j*i)indices.push(a-206,a-205,a,a-206,a,a-1)}
for(const [type,arr] of [[gl.ARRAY_BUFFER,new Float32Array(points)],[gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices)]]){gl.bindBuffer(type,gl.createBuffer());gl.bufferData(type,arr,gl.STATIC_DRAW)}const loc=gl.getAttribLocation(pr,'point');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
const u={};un=k=>u[k]??=gl.getUniformLocation(pr,k);set=(k,...a)=>gl['uniform'+a.length+'f'](un(k),...a);can.addEventListener('webglcontextlost',e=>{e.preventDefault();useFlat('WebGL context lost')});}
function useFlat(reason){if(!gl)return;console.warn('Portrait: switching to Canvas 2D',reason);const old=can,next=old.cloneNode(false);next.onpointerdown=old.onpointerdown;next.onlostpointercapture=old.onlostpointercapture;next.onpointercancel=old.onpointercancel;next.onpointerup=old.onpointerup;old.replaceWith(next);can=next;gl=null;drag=null;keyCache=lightingCache=null;passes.forEach(p=>p.channels=null)}
// Select by the live viewport, not the dimensions of an 8K export.
const widePointer=matchMedia('(min-width: 801px) and (pointer: fine)');
let desktopOutfit=false,desktopLayers,wardrobeLoad,portraitTexture;
const img=new Image();
let mobileLayers,mobileLoad,selection=0;
function applyOutfit(useDesktop){
 desktopOutfit=useDesktop;
 if(!gl){
  keyCache=lightingCache=null;
  passes.forEach(layer=>{layer.channels=null});
  return;
 }
 if(!portraitTexture)portraitTexture=gl.createTexture();
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,portraitTexture);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 if(useDesktop)gl.texSubImage2D(gl.TEXTURE_2D,0,0,1920,gl.RGBA,gl.UNSIGNED_BYTE,desktopLayers[0]);
 else gl.texSubImage2D(gl.TEXTURE_2D,0,0,1480,gl.RGBA,gl.UNSIGNED_BYTE,mobileLayers[0]);
 gl.generateMipmap(gl.TEXTURE_2D);
 for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
 if(!useDesktop)upload(3,"relief",mobileLayers[7]);
 illumId=-1;
}
async function syncOutfit(){
 const token=++selection,wide=widePointer.matches;
 const load=()=>Promise.all(['portrait.webp',...looks.map((_,i)=>`pass${i}.webp`),...(!wide&&gl?['relief.png']:[])].map(async name=>{
  return loadImage(new Image(),`${wide?'desktop':'mobile'}/${name}`);
 }));
 try{if(wide)desktopLayers=await(wardrobeLoad ||= load());else mobileLayers=await(mobileLoad ||= load())}catch(e){if(wide)wardrobeLoad=null;else mobileLoad=null;throw e}
 if(token!==selection)return;
 if(wide!==widePointer.matches)return syncOutfit();
 if(!ready||desktopOutfit!==wide)applyOutfit(wide);checkGL=true;
}
async function loadImage(im,url){
 let err;
 for(let i=0;i<2;i++){
  let timer;
  try{
   await Promise.race([new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(Error('Image failed: '+url));im.src=url+(i?'?retry='+Date.now():'');if(im.complete&&im.naturalWidth)resolve()}),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Image timed out: '+url)),16000)})]);
   if(im.naturalWidth)return im;
  }catch(e){err=e}finally{clearTimeout(timer);im.onload=im.onerror=null}
 }
 throw err||Error('Empty image: '+url);
}
async function loadOutfit(){try{await syncOutfit()}catch(e){if(!gl)throw e;useFlat(e);await syncOutfit()}}
function showFailure(error){console.error('Portrait unavailable',error);failed=true;msg(zh?'角色加载失败，点击重试':'Portrait failed to load. Tap to retry');$('output').style.pointerEvents='auto';$('output').style.cursor='pointer';$('output').onclick=()=>location.reload()}
async function start(){
 can.style.visibility='hidden';msg(zh?'正在加载角色…':'Loading portrait…');
 try{
  await Promise.all([loadImage(img,'portrait.webp'),...passes.map((p,i)=>loadImage(p,'pass'+i+'.webp'))]);
  try{if(!new URLSearchParams(location.search).has('compat'))initGL()}catch(e){useFlat(e)}
  await loadOutfit();
  const onChange=()=>loadOutfit().catch(showFailure);if(widePointer.addEventListener)widePointer.addEventListener('change',onChange);else widePointer.addListener(onChange);
  ready=true;requestAnimationFrame(loop);
 }catch(e){showFailure(e)}
}
// One scale for the entire bust. Fit between the phone controls, not the
// edges of the backing buffer. The same frame drives all hit testing.
const layout=(w,h,photo=false)=>{
 const mob=!photo&&!clean&&getComputedStyle($('#tabs')).display!='none',side=mob&&w>=h&&h<=630;
 const area=photo||clean?w:mob?side?w-322:w:w-320-w*.035;
 if(!desktopOutfit){
  const cut=1555;
  const low=mob&&!side?$('aside').getBoundingClientRect().top:h;
  const safe=mob?Math.max(57,$('header').getBoundingClientRect().bottom+8):h*.045;
  const scale=Math.min((low-safe)/cut,area/(mob?1040:940));
  return [area/2,low-cut*scale,scale,mob&&!side?1:0];
 }
 const cut=1460;
 if(mob&&!side){
  const dock=$('aside').getBoundingClientRect().top;
  const safe=Math.max(57,$('header').getBoundingClientRect().bottom+8,($('#author')?.getBoundingClientRect().bottom||0)+9);
  const scale=Math.min(area/1190,Math.max(100,dock-safe)/cut);
  return [area/2,dock-cut*scale,scale,1];
 }
 if((photo||clean)&&h>w){
  const portraitCut=1490;
  const scale=Math.min(w/890,h*.948/portraitCut);
  return [w/2,h-portraitCut*scale,scale,0];
 }
 const scale=Math.min(h*.955/1235,area/877);
 return [area/2,Math.max(h*.045,h-cut*scale),scale,0];
};
let fx=[...faces[0]],eyes=[0,0],goal=[0,0],drag=null,pull=[0,0,0,0],vel=[0,0],clock=0,last=0,ratio=1;
let patchId=-1,illumId=-1;const textures=[];
function upload(unit,name,image){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,textures[unit]??=gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.uniform1i(un(name),unit)}
function draw(w,h,F,tile){drawFace();if(!gl)return flatDraw(w,h,F,tile);if(patchId!==rev){upload(1,'faceAtlas',detail);patchId=rev}if(illumId!==light){upload(2,'illum',passes[light]);if(desktopOutfit)gl.texSubImage2D(gl.TEXTURE_2D,0,0,960,gl.RGBA,gl.UNSIGNED_BYTE,desktopLayers[1+light]);else gl.texSubImage2D(gl.TEXTURE_2D,0,0,740,gl.RGBA,gl.UNSIGNED_BYTE,mobileLayers[1+light]);illumId=light}gl.uniform1i(un('wideSleeves'),desktopOutfit?1:0);gl.viewport(0,0,can.width,can.height);set('frame',F[0],F[1],F[2],F[3]?1:0);set('screen',w,h);set('tile',...tile);set('clock',clock);set('gaze',...eyes);set('pose',eyes[0]*.005,eyes[1]*.006);set('breath',Math.sin(clock*1.69));set('pull',...pull);set('face',...fx.slice(0,4));set('lids',...fx.slice(4,6));['key','tint','rim'].forEach((s,i)=>set(s,...looks[light][i]));set('power',$('#base').checked?$('#baseV').value/77:0);set('glow',$('#rim').checked?$('#rimV').value/80:0);gl.uniform1i(un('bg'),1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.uniform1i(un('bg'),0);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)}
function screenDraw(){
 const render=()=>{const limit=gl?gl.getParameter(gl.MAX_RENDERBUFFER_SIZE):4096;ratio=Math.min(devicePixelRatio||1,2.5,limit/innerWidth,limit/innerHeight);let w=Math.max(1,Math.round(innerWidth*ratio)),h=Math.max(1,Math.round(innerHeight*ratio));if(can.width!==w||can.height!==h){can.width=w;can.height=h;checkGL=true}draw(w,h,layout(innerWidth,innerHeight).map(x=>x*ratio),[0,0,w,h]);if(gl&&(gl.isContextLost()||checkGL)){const e=gl.getError();if(gl.isContextLost()||e!==gl.NO_ERROR)throw Error('WebGL render error '+e);const pixel=new Uint8Array(4);gl.readPixels(1,Math.max(0,h-2),1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);if(pixel[0]+pixel[1]+pixel[2]===0)throw Error('WebGL returned a black frame');checkGL=false}};
 try{render()}catch(e){if(!gl)throw e;useFlat(e);render()}
 if(!firstFrame){firstFrame=true;can.style.visibility='visible';msg('')}
}
function loop(ts){if(failed)return;requestAnimationFrame(loop);if(busy)return;let dt=Math.min(.05,(ts-last)/1000);last=ts;clock+=dt;const [k,d]=[[85,17],[245,9],[460,21]][soft];for(let i=0;i<2;i++){eyes[i]+= (1-Math.exp(-dt*14))*(($('#track').checked?goal[i]:0)-eyes[i]);if(!drag)for(let j=0;j<5;j++){vel[i]-=(k*pull[i+2]+d*vel[i])*dt/5;pull[i+2]+=vel[i]*dt/5}}fx=fx.map((x,i)=>x+(faces[mood][i]-x)*(1-Math.exp(-dt*20)));fx[4]=blinkAt(clock*1000);try{screenDraw()}catch(e){showFailure(e)}}
function pointer(e){let [x,y,s]=layout(innerWidth,innerHeight),dx=(e.clientX-x)/s,dy=(e.clientY-y)/s-480;goal=[13*Math.tanh(dx/244),6*Math.tanh(dy/245)];if(drag&&drag.id===e.pointerId){let a=dx-drag.x,b=dy-drag.y,r=Math.hypot(a,b),l=+$('#stretch').value*[.77,1,.65][soft];pull[2]=a*l/(r+l);pull[3]=b*l/(r+l)}return [dx,dy]}
window.addEventListener('pointermove',pointer);window.addEventListener('pointerdown',pointer);can.onpointerdown=e=>{let [x,y]=pointer(e);if(Math.abs(Math.abs(x)-122)<91&&Math.abs(y-105)<84){drag={x,y,id:e.pointerId};pull=[431+x,425+y,Math.sign(x)*9,-4];vel=[0,0];can.setPointerCapture(e.pointerId)}};can.onlostpointercapture=can.onpointercancel=can.onpointerup=e=>{if(e.pointerId===drag?.id)drag=null};
const [hide,reset,shot]=$$('nav button');hide.onclick=()=>{clean=!clean;refresh()};reset.onclick=()=>{mood=0;light=tab=0;soft=1;goal=[0,0];$$('input').forEach(el=>{el.checked=true;el.value=el.defaultValue});refresh()};
shot.onclick=async()=>{if(busy||!ready)return;busy=true;const open=fx[4];if(mood===5)fx[4]=1;msg(t[11]);await new Promise(r=>setTimeout(r,60));try{const c=document.createElement('canvas'),w=c.width=4320,h=c.height=7680,ctx=c.getContext('2d'),f=layout(w,h,true);can.width=1080;can.height=1280;for(let y=0;y<h;y+=1280)for(let x=0;x<w;x+=1080){draw(w,h,f,[x,y,1080,1280]);ctx.drawImage(can,x,y)}screenDraw();const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.98));let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Aventurine-8K.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000);msg('')}catch{msg(t[12]);setTimeout(()=>msg(''),4000)}finally{fx[4]=open;busy=false}};
start();
