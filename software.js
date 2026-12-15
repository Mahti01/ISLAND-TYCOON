// Triangle rasterizer for browsers with no WebGL2 context. The same geometry,
// transforms and depth rules are used for gameplay in either renderer.
import * as T from './lib/three.js'
import {coast,clamp} from './island.js?v=120'
const {min,max,abs,sqrt,floor,ceil,round,sin,cos}=Math
const bufferColor=(r,g,b)=>0xff000000|(b<<16)|(g<<8)|r
const channel=x=>min(255,round(255*Math.pow(max(0,x),.45)))
const light=new T.Vector3(-23,39,19).normalize()
const cache=new WeakMap()
const M=1536,SS=M/185
function prepare(m){
 let geom=m.geometry,old=cache.get(geom)
 if(old)return old
 const a=geom.attributes.position.array,c=geom.attributes.color?.array,idx=geom.index?.array,
 count=idx?idx.length:a.length/3,group=new Map(),normal=new T.Vector3()
 const span=count>5000?4:200
 for(let i=0;i<count;i+=3){
 let u=3*(idx?idx[i]:i),v=3*(idx?idx[i+1]:i+1),w=3*(idx?idx[i+2]:i+2)
 const x=a[u],y=a[u+1],z=a[u+2],key=count>5000?floor(x/span)+floor(z/span)*1000:0
 let row=group.get(key)
 if(!row){row={verts:[],tri:[],colors:[],map:new Map(),bounds:new T.Box3()};group.set(key,row)}
 const dx=a[v]-x,dy=a[v+1]-y,dz=a[v+2]-z,ex=a[w]-x,ey=a[w+1]-y,ez=a[w+2]-z
 normal.set(dy*ez-dz*ey,dz*ex-dx*ez,dx*ey-dy*ex).normalize()
 let dot=normal.dot(light)
 let rgb=m.material.color,r=c?(c[u]+c[v]+c[w])/3:rgb.r,g=c?(c[u+1]+c[v+1]+c[w+1])/3:rgb.g,b=c?(c[u+2]+c[v+2]+c[w+2])/3:rgb.b
 for(let side of [1,-1]){
 let f=max(0,dot*side),top=normal.y*side
 row.colors.push(bufferColor(channel(r*(.495+.098*top+.79*f)),channel(g*(.511+.11*top+.66*f)),channel(b*(.616+.13*top+.437*f))))
 }
 for(let p of [u,v,w]){
 let id=idx?p:round(a[p]*10000)+','+round(a[p+1]*10000)+','+round(a[p+2]*10000)
 let k=row.map.get(id)
 if(k===undefined){
 k=row.verts.length/3;row.map.set(id,k)
 row.verts.push(a[p],a[p+1],a[p+2]);row.bounds.expandByPoint(normal.set(a[p],a[p+1],a[p+2]))
 }
 row.tri.push(k)
 }
 }
 let out=[]
 for(let r of group.values()){
 let sphere=r.bounds.getBoundingSphere(new T.Sphere()),n=r.verts.length/3
 out.push({s:sphere,v:Float32Array.from(r.verts),i:Uint32Array.from(r.tri),c:Uint32Array.from(r.colors),sx:new Float32Array(n),sy:new Float32Array(n),sz:new Float32Array(n),bits:new Uint8Array(n)})
 }
 cache.set(geom,out);return out
}
function cast(obj,sm){
 const e=obj.matrixWorld.elements
 for(let {v,i,sx,sy,sz} of prepare(obj)){
 for(let n=0,j=0;n<v.length;n+=3,j++){
 let x=v[n],y=v[n+1],z=v[n+2],h=x*e[1]+y*e[5]+z*e[9]+e[13]
 sx[j]=(x*e[0]+y*e[4]+z*e[8]+e[12]+h*23/39)*SS+M*.5
 sy[j]=(x*e[2]+y*e[6]+z*e[10]+e[14]-h*19/39)*SS+M*.5
 sz[j]=h
 }
 for(let j=0;j<i.length;j+=3){
 let a=i[j],b=i[j+1],c=i[j+2],x=sx[a],y=sy[a],dx=sx[b]-x,dy=sy[b]-y,ex=sx[c]-x,ey=sy[c]-y,det=dx*ey-dy*ex
 if(abs(det)<.01)continue
 let l=max(0,ceil(min(x,sx[b],sx[c]))),r=min(M-1,floor(max(x,sx[b],sx[c])))
 let t=max(0,ceil(min(y,sy[b],sy[c]))),bt=min(M-1,floor(max(y,sy[b],sy[c])))
 let h=sz[a],dh=sz[b]-h,eh=sz[c]-h
 for(let yy=t;yy<=bt;yy++)for(let xx=l;xx<=r;xx++){
 let u=((xx-x)*ey-(yy-y)*ex)/det,f=((yy-y)*dx-(xx-x)*dy)/det
 if(u>=0&&f>=0&&u+f<=1){let ix=yy*M+xx;sm[ix]=max(sm[ix],h+u*dh+f*eh)}
 }
 }
 }
}
export function software(canvas){
 const ctx=canvas.getContext('2d',{alpha:false}),view=new T.Matrix4(),vp=new T.Matrix4(),sphere=new T.Sphere(),frustum=new T.Frustum()
 const sm=new Float32Array(M*M),fixed=new Float32Array(M*M),shore=new Float32Array(512*512),wave=new Float32Array(2048)
 for(let i=0;i<wave.length;i++)wave[i]=sin(i*Math.PI/1024)
 for(let z=0;z<512;z++)for(let x=0;x<512;x++)shore[z*512+x]=coast((x-165)*.266,(z-180)*.239)
 const skyColor=new Uint32Array(500),waterColor=new Uint32Array(500)
 for(let i=0;i<500;i++){
 const a=clamp(sqrt(i/290)),d=clamp(i/380)
 skyColor[i]=bufferColor(255-186*a,243-57*a,222+32*a)
 waterColor[i]=bufferColor(86-77*clamp(d*3),238-128*sqrt(d),219-34*d)
 }
 let w,h,hw,hh,focal,depth,pix,data,ratio=1,seaTime=0,baseDepth,basePixels,cacheReady=false
 const baseView=new T.Matrix4()
 const shadowMap={needsUpdate:true}
 function raster(x0,y0,z0,x1,y1,z1,x2,y2,z2,col,back){
 let ax=x1-x0,ay=y1-y0,bx=x2-x0,by=y2-y0,det=ax*by-ay*bx
 if(abs(det)<.099)return
 let l=max(0,ceil(min(x0,x1,x2))),r=min(w-1,floor(max(x0,x1,x2)))
 let t=max(0,ceil(min(y0,y1,y2))),b=min(h-1,floor(max(y0,y1,y2)))
 if(l>r||t>b)return
 let d=1/det,ux=by*d,uy=-bx*d,vx=-ay*d,vy=ax*d,dz1=z1-z0,dz2=z2-z0
 let color=det<0?col:back
 const fog=clamp((3/(z0+z1+z2)-6)*.009,0,.79)
 if(fog>.01)color=bufferColor((color&255)*(1-fog)+172*fog,(color>>8&255)*(1-fog)+223*fog,(color>>16&255)*(1-fog)+245*fog)
 for(let y=t;y<=b;y++){
 let u=ux*(l-x0)+uy*(y-y0),v=vx*(l-x0)+vy*(y-y0),index=y*w+l
 for(let x=l;x<=r;x++,index++,u+=ux,v+=vx){
 if(u>=-.00001&&v>=-.00001&&u+v<=1.00001){
 let z=z0+dz1*u+dz2*v
 if(z>depth[index]){depth[index]=z;pix[index]=color}
 }
 }
 }
 }
 function clip(ids,sx,sy,sz,c1,c2){
 const q=[];for(let j=0;j<3;j++){
 let a=ids[j],b=ids[(j+1)%3],za=1/sz[a],zb=1/sz[b]
 if(za>=.09)q.push([sx[a],sy[a],sz[a]])
 if((za>=.09)!=(zb>=.09)){
 let t=(.09-za)/(zb-za)
 q.push([hw+((sx[a]-hw)*za*(1-t)+(sx[b]-hw)*zb*t)/.09,hh+((sy[a]-hh)*za*(1-t)+(sy[b]-hh)*zb*t)/.09,1/.09])
 }
 }
 if(q.length>=3)raster(...q[0],...q[1],...q[2],c1,c2)
 if(q.length==4)raster(...q[0],...q[2],...q[3],c1,c2)
 }
 function draw(obj,cam){
 view.multiplyMatrices(cam.matrixWorldInverse,obj.matrixWorld)
 const e=view.elements
 for(let {s,v,i,c,sx,sy,sz,bits} of prepare(obj)){
 sphere.copy(s).applyMatrix4(obj.matrixWorld)
 if(!frustum.intersectsSphere(sphere)||obj.userData.detail&&cam.position.distanceToSquared(sphere.center)>430)continue
 for(let n=0,j=0;n<v.length;n+=3,j++){
 let x=v[n],y=v[n+1],z=v[n+2],d=-(x*e[2]+y*e[6]+z*e[10]+e[14])||.00001
 let u=(x*e[0]+y*e[4]+z*e[8]+e[12])*focal,b=-(x*e[1]+y*e[5]+z*e[9]+e[13])*focal
 sx[j]=hw+u/d;sy[j]=hh+b/d;sz[j]=1/d
 bits[j]=(d<.09?16:0)|(u<-hw*d?1:0)|(u>hw*d?2:0)|(b<-hh*d?4:0)|(b>hh*d?8:0)
 }
 for(let j=0,k=0;j<i.length;j+=3,k+=2){
 let a=i[j],b=i[j+1],d=i[j+2]
 if(bits[a]&bits[b]&bits[d])continue
 if((bits[a]|bits[b]|bits[d])&16){clip([a,b,d],sx,sy,sz,c[k],c[k+1]);continue}
 raster(sx[a],sy[a],sz[a],sx[b],sy[b],sz[b],sx[d],sy[d],sz[d],c[k],c[k+1])
 }
 }
 }
 function beamGlow(beam,cam){
 const point=x=>new T.Vector3(x,0,0).applyMatrix4(beam.matrixWorld).project(cam)
 const center=point(0),x=hw*(center.x+1),y=hh*(1-center.y)
 if(center.z<0||center.z>1||x<0||y<0||x>=w||y>=h)return
 const d=new T.Vector3().setFromMatrixPosition(beam.matrixWorld).applyMatrix4(cam.matrixWorldInverse)
 if(1/depth[floor(y)*w+floor(x)]<-d.z-1.6)return
 const size=focal/-d.z
 ctx.save();ctx.globalCompositeOperation='lighter'
 for(const sign of [-1,1]){
  const end=point(13*sign),dx=hw*(end.x+1)-x,dy=hh*(1-end.y)-y
  const length=Math.hypot(dx,dy)
  if(length<size||end.z>=1)continue
  ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(dy,dx))
  const fill=ctx.createLinearGradient(0,0,length,0)
  fill.addColorStop(0,'rgba(255,215,119,.75)');fill.addColorStop(1,'rgba(255,210,61,0)')
  ctx.fillStyle=fill;ctx.beginPath()
  ctx.moveTo(0,-size*.3);ctx.lineTo(length,-size*1.52)
  ctx.lineTo(length,size*1.52);ctx.lineTo(0,size*.3);ctx.fill();ctx.restore()
 }
 const glow=ctx.createRadialGradient(x,y,0,x,y,size*1.8)
 glow.addColorStop(0,'#ffec93');glow.addColorStop(1,'#ffb30000')
 ctx.fillStyle=glow;ctx.fillRect(x-2*size,y-2*size,4*size,4*size)
 ctx.restore()
 }
 function finish(cam){
 const e=cam.matrixWorld.elements,cx=e[12],cy=e[13],cz=e[14],stepX=e[0]/focal,stepZ=e[2]/focal,start=(.5-hw)/focal
 const speed=seaTime*365
 for(let y=0,index=0;y<h;y++){
 const b=(hh-y)/focal,vy=e[5]*b-e[9],sky=skyColor[min(499,max(0,vy*1000|0))]
 let vx=e[0]*start+e[4]*b-e[8],vz=e[2]*start+e[6]*b-e[10]
 const sea=-vy/cy
 for(let x=0;x<w;x++,index++,vx+=stepX,vz+=stepZ){
 const inv=depth[index]
 if(!inv&&sea<=.005){pix[index]=sky;continue}
 if(sea>inv&&sea>.005){
 const u=cx+vx/sea,v=cz+vz/sea,X=u/.266+165,Z=v/.239+180
 let c=-26
 if(X>0&&Z>0&&X<510&&Z<510){
 let i=(Z|0)*512+(X|0),tx=X%1,tz=Z%1
 c=(shore[i]*(1-tx)+shore[i+1]*tx)*(1-tz)+(shore[i+512]*(1-tx)+shore[i+513]*tx)*tz
 }
 const s=wave[(u*428+v*1247+speed)&2047]+wave[(v*1919-speed+u*181)&2047]+wave[(v*921+speed*2-u*206)&2047]
 let r=waterColor[min(499,max(0,(-c+.22*s)*17|0))]
 if(c<0&&c>-5&&abs(s)<.18)r+=0x050b0e
 if(sea<.029){
  const haze=clamp((1/sea-35)/83)*clamp((-c-3)/12)
  r=bufferColor((r&255)*(1-haze)+193*haze,(r>>8&255)*(1-haze)+226*haze,(r>>16&255)*(1-haze)+239*haze)
 }
 if(abs(c+.26+s*.117)<.133||abs(c+1.4+s*.154)<.054||s>2.56&&sea>.018)r=0xfffff8dd
 else if(s>1.45)r+=0x080908
 pix[index]=r;continue
 }
 if(!inv){pix[index]=sky;continue}
 const d=1/inv,Y=cy+vy*d
 if(d>56||Y>16||Y<-.2)continue
 let u=(cx+vx*d+Y*23/39)*SS+M/2,b=(cz+vz*d-Y*19/39)*SS+M/2
 if(u<=0||b<=0||u>=M-1||b>=M-1)continue
 let ix=(b|0)*M+(u|0),bias=Y+.135
 let cover=(sm[ix]>bias)+(sm[ix+1]>bias)+(sm[ix+M]>bias)+(sm[ix+M+1]>bias)
 if(cover){
 const c=pix[index];pix[index]=bufferColor((c&255)*(1-cover*.088),(c>>8&255)*(1-cover*.072),(c>>16&255)*(1-cover*.039))
 }
 }
 }
 ctx.putImageData(data,0,0)
 }
 return {shadowMap,setPixelRatio(r){ratio=r},setSize(x,y){
 let scale=min(ratio,Math.sqrt(770000/(x*y)))
 w=canvas.width=round(x*scale);h=canvas.height=round(y*scale);hw=w*.5;hh=h*.5
 baseDepth=new Float32Array(w*h);basePixels=new Uint32Array(w*h);cacheReady=false
 depth=new Float32Array(w*h);data=ctx.createImageData(w,h);pix=new Uint32Array(data.data.buffer)
 },render(scene,cam){
 scene.updateMatrixWorld();focal=hh*cam.projectionMatrix.elements[5]
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 const refresh=shadowMap.needsUpdate||!cacheReady||!baseView.equals(cam.matrixWorld)
 if(shadowMap.needsUpdate){
 sm.fill(-2);scene.traverseVisible(o=>{if(o.isMesh&&o.castShadow)cast(o,sm)})
 fixed.set(sm);shadowMap.needsUpdate=false
 }else sm.set(fixed)
 if(refresh){
 depth.fill(0)
 scene.traverseVisible(o=>{
 if(o.isMesh&&!o.userData.dynamic&&!o.userData.hero&&!o.material.transparent&&!o.material.isShaderMaterial)draw(o,cam)
 })
 baseDepth.set(depth);basePixels.set(pix);baseView.copy(cam.matrixWorld);cacheReady=true
 }else{depth.set(baseDepth);pix.set(basePixels)}
 let beam
 scene.traverseVisible(o=>{
 if(!o.isMesh)return
 if(o.userData.beam){beam=o;return}
 if(o.material.isShaderMaterial){if(o.material.uniforms.t)seaTime=o.material.uniforms.t.value;return}
 if(o.userData.hero)cast(o,sm)
 if(o.userData.hero||o.userData.dynamic)draw(o,cam)
 })
 finish(cam)
 if(beam)beamGlow(beam,cam)
 }}
}
