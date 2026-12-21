const vertex=`#version 300 es
precision highp float;
in vec2 point;
uniform vec4 frame,tile,pull,face;
uniform vec2 pose;
uniform float breath;
uniform bool wideSleeves;
uniform highp sampler2D relief;
uniform int bg;
out vec2 uv;
out vec3 pos;
float bell(vec2 d){return exp(-dot(d,d));}
void main(){
 uv=point;
 if(bg==1){gl_Position=vec4(point,0.,1.);return;}
 vec2 p=point;float x=p.x-431.,y=p.y;
 float head=1.-smoothstep(645.,930.,y);
 float z=210.*sqrt(max(.025,1.-pow(abs(x)/357.,2.)-pow(abs(y-333.)/427.,2.)));
 z+=47.*bell(vec2(x/45.,(y-509.)/72.))+32.*bell(vec2(x/143.,(y-597.)/99.));
 z+=39.*bell(vec2((abs(x)-121.)/86.,(y-521.)/66.));
 z+=48.*bell(vec2((x+208.)/125.,(y-204.)/125.))+42.*bell(vec2((x-6.)/153.,(y-83.)/92.));
 z=mix(136.*sqrt(max(.06,1.-x*x/310000.))+34.*bell(vec2((abs(x)-225.)/47.,(y-979.)/178.)),z,head);
 float dx=abs(x)-116.;float eye=bell(vec2(dx/63.,(y-419.)/37.));
 p.y+=face.x*dx*.38*bell(vec2(dx/71.,(y-360.)/26.))+face.y*(y-443.)*eye;
 p.y-=face.w*2.3*bell(vec2((x-126.)/76.,(y-525.)/64.));
 float w=bell((point-pull.xy)/vec2(94.,82.));p+=pull.zw*w;z+=length(pull.zw)*.44*w;
 p.x+=pose.x*head*(z-96.)+breath*head*3.;p.y+=pose.y*head*(z-99.)+breath*4.;
 z+=smoothstep(830.,995.,y)*32.*bell(vec2((abs(x)-526.)/97.,(y-1048.)/146.));
 // Relief for the ribcage, narrowing waist, folded shirt and knotted sash.
 float waist=smoothstep(1390.,1860.,y), belt=bell(vec2(0.,(y-2055.)/132.));
 float girth=448.-waist*95.+belt*34.;
 float crossSection=sqrt(max(.01,1.-x*x/(girth*girth)));
 float chest=(176.-waist*41.+belt*50.)*crossSection;
 chest+=23.*bell(vec2((abs(x)-122.)/128.,(y-1410.)/135.));
 chest+=35.*bell(vec2((abs(x)-282.)/82.,(y-1640.)/380.));
 chest+=48.*bell(vec2((x+82.)/112.,(y-2040.)/85.));
 // Relaxed arms hang beside the ribs. Round the sleeve and tuck the
 // forearm back in slightly below the gathered cuff.
 float elbow=bell(vec2(0.,(y-1695.)/228.));
 float armAxis=540.+31.*elbow-18.*smoothstep(1820.,2240.,y);
 float armRadius=mix(147.+19.*elbow,92.,smoothstep(1820.,2050.,y));
 float armRound=sqrt(max(.0,1.-pow(abs(abs(x)-armAxis)/armRadius,2.)));
 float sleeve=armRound*(100.+18.*elbow+14.*bell(vec2(0.,(y-1810.)/51.)));
 if(wideSleeves)chest+=68.*bell(vec2((abs(x)-626.)/146.,(y-1400.)/220.));
 else chest=mix(chest,sleeve,smoothstep(370.,469.,abs(x)));
 z=mix(z,chest,smoothstep(1100.,1345.,y));
 if(!wideSleeves){
  float weight=smoothstep(723.,946.,y);
  float surface=255.*textureLod(relief,clamp(vec2((x+768.)/1536.,(y-660.)/860.),0.,1.),0.).r;
  z=mix(z,surface,weight);
  p.y+=weight*breath*(surface-100.)*.019;
  p.x+=weight*(surface-100.)*(pose.x*.24+sign(x)*breath*.018);
 }
 pos=vec3(p,z);vec2 coord=(p-vec2(431.,-55.))*frame.z+frame.xy;
 gl_Position=vec4(((coord-tile.xy)/tile.zw*2.-1.)*vec2(1.,-1.),-z/600.,1.);
}`;
const fragment=`#version 300 es
precision highp int;
precision highp float;
in vec2 uv;in vec3 pos;out vec4 frag;
uniform bool wideSleeves;
uniform sampler2D tex,faceAtlas,illum;
uniform vec4 tile,frame,pull;
uniform vec3 key,tint,rim;
uniform vec2 screen,gaze,lids;
uniform float power,glow,clock;
uniform int bg;
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float stars(vec2 p,float scale){vec2 q=p*scale;vec2 i=floor(q);float h=hash(i);vec2 d=fract(q)-.13-.74*vec2(hash(i+23.),hash(i-17.));float r=length(d);return step(.51,h)*(.18+.82*h*h)*(1.+.22*sin(clock*1.8+72.*h))*(exp(-r*r*4900.)+.16*exp(-r*16.)+step(.986,h)*(.65*exp(-abs(d.x)*180.-abs(d.y)*14.)+.65*exp(-abs(d.y)*180.-abs(d.x)*14.)));}
vec4 get(vec2 p){float v=p.y+80.;float packedY=wideSleeves?min(1220.,v)*2.+max(0.,v-1220.)*1.3:v*2.;return textureLod(tex,vec2((p.x+337.)/1536.,packedY/4052.),max(0.,log2(1.5/frame.z)));}
float gauss(vec2 d){return exp(-dot(d,d));}
void main(){
 if(bg==1){vec2 c=tile.xy+vec2(gl_FragCoord.x,tile.w-gl_FragCoord.y);vec2 p=c/screen.y;float y=p.y;
 vec3 col=mix(vec3(.015,.042,.116),vec3(.015,.20,.335),smoothstep(.0,.64,y));col=mix(col,vec3(.018,.57,.69),smoothstep(.46,1.12,y));
 float a=(c.x-frame.x)/screen.y;col+=vec3(.02,.15,.23)*exp(-5.*a*a-12.*(y-.71)*(y-.71));col*=1.-.52*smoothstep(.32,1.35,abs(a));
 col+=vec3(.76,.91,1.)*(stars(p,13.)+.59*stars(p+5.,24.)+.51*stars(p+10.,39.));
 col+=.014*(hash(c)-.5);frag=vec4(col,1.);return;}
 if(!wideSleeves&&uv.y>=1519.)discard;
 vec3 n=normalize(cross(dFdx(pos),-dFdy(pos)));vec4 s=get(uv);if(s.a<.005)discard;
 vec3 col=s.rgb;
 vec2 st=(uv-vec2(226.,371.))/vec2(420.,300.);
 if(all(greaterThan(st,vec2(.002))) && all(lessThan(st,vec2(.998)))){
   // Downsample the moving face with the same footprint as the portrait.
   vec2 d=clamp(0.24/frame.z-.12,0.,1.15)/vec2(840.,600.);
   col=.25*(textureLod(faceAtlas,st-d,0.).rgb+textureLod(faceAtlas,st+d,0.).rgb+textureLod(faceAtlas,st+vec2(-d.x,d.y),0.).rgb+textureLod(faceAtlas,st+vec2(d.x,-d.y),0.).rgb);
 }
 col=mix(col,vec3(1.,.38,.49),(.11+lids.y+.25*length(pull.zw)/85.)*gauss(vec2((abs(uv.x-431.)-122.)/59.,(uv.y-502.)/30.)));
 vec3 passes=texture(illum,(uv+vec2(337.,80.))/vec2(1536.,2460.)).rgb;
 float shade=passes.r;
 vec3 diffuse=mix(key,tint,shade);
 vec3 ambient=vec3(.52,.545,.675);
 vec3 pigment=col;
 col*=mix(ambient,diffuse,power);
 float fresnel=pow(clamp(1.-n.z,0.,1.),2.);
 float glint=passes.g*power*(.84+.16*fresnel);
 col+=key*glint*(1.-.69*col)*pigment;
 col+=glow*rim*passes.b*(1.-.62*col)*(.97+.28*fresnel);
 frag=vec4(col,s.a*(1.-frame.w*(wideSleeves?smoothstep(1365.,1470.,uv.y):smoothstep(1400.,1513.,uv.y))));
}`;