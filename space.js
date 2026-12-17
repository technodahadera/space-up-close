// Single shared WebGL context. All terrain and motions are explanatory models.
let renderer, disposeScene=()=>{}
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function stage(host,id='sat',hero=false){
 disposeScene()
 const T=window.THREE, pi=Math.PI, {sin,cos,pow,exp}=Math
 let u=0,paused=motion.matches,frame,last=0,time=0,seed=274
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function fallback(){
 host.innerHTML='<img class="fallback" alt="תמונת היעד" src="'+pic(id)+'">'
 const im=host.firstChild
 const alternate=({jup:'storm',ven:'radar',eur:'ice',mars:'olympus'})[id]
 return {set(v){if(alternate){const next=pic(v>=.5?alternate:id);if(im.getAttribute('src')!==next)im.src=next}else im.style.transform='scale('+(1+v*1.35)+')'},toggle(){},fallback:true,comparison:Boolean(alternate)}}
 if(!T)return fallback()
 try{renderer??=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'})}catch{return fallback()}
 const R=renderer,sc=new T.Scene(),cam=new T.PerspectiveCamera(38,1,.01,90),group=new T.Group()
 R.setPixelRatio(Math.min(devicePixelRatio,1.7));R.setClearColor(0,0);host.replaceChildren(R.domElement);sc.add(group)
 function mesh(g,m,parent=group){let a=new T.Mesh(g,m);parent.add(a);return a}
 function light(x,y,z,c,p){let a=new T.DirectionalLight(c,p);a.position.set(x,y,z);sc.add(a);return a}
 const sun=light(-4,3,2,0xffeddb,2.45),fill=light(4,1,-3,0x7ca6ff,1.25)
 sc.add(new T.HemisphereLight(0xe4efff,0x495880,.57))
 let assets=[],tick=()=>{},wait=()=>{},w=0,h=0
 function texture(key){let a=new T.TextureLoader().load(pic(key),()=>wait());a.colorSpace=T.SRGBColorSpace;assets.push(a);return a}
 function noise(x,y){return .54*sin(x*1.7+cos(y*1.9))+.23*sin(x*3.9+y*4)+.13*cos(y*6.3-x*7.4)+.07*cos(y*16+x*11.8)+.03*sin(39*x-23*y)}
 function field(count,color,size){
 let g=new T.BufferGeometry(),p=new Float32Array(count*3),a=new T.BufferAttribute(p,3)
 g.setAttribute('position',a);let points=new T.Points(g,new T.PointsMaterial({color,size,transparent:true,opacity:.87}));points.frustumCulled=false;group.add(points);return [a,points]}
 if(hero){
 // Saturn with atmospheric bands, a limb and a translucent particle disk
 let g=new T.SphereGeometry(1,128,96),planet=mesh(g,new T.ShaderMaterial({vertexShader:'varying vec3 n; varying float lat;void main(){lat=position.y;n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 n; varying float lat;
 void main(){vec3 N=normalize(n);float y=lat;float d=dot(N,normalize(vec3(-.82,.51,.38)));
 float bands=.035*sin(97.*y)+.015*sin(201.*y)+.024*cos(151.*y)+.05*sin(27.*y)+.015*cos(481.*y);
 vec3 col=mix(vec3(.98,.76,.52),vec3(.49,.37,.34),smoothstep(.03,.82,abs(y)))+bands;
 col+=vec3(.14,.09,.05)*smoothstep(.55,.9,sin(17.*y)); col+=vec3(-.18,-.05,.02)*smoothstep(.66,.98,y);
 float f=pow(1.-max(0.,N.z),2.7);
 col*=pow(max(0.,d+.08),.55)*1.15+.065;col+=vec3(.015,.045,.115)*(1.-max(d,0.));
 col+=mix(vec3(.14,.34,.60),vec3(.99,.83,.52),smoothstep(-.2,.4,d))*f*.75;
 gl_FragColor=vec4(col,1.);}`}))
 planet.scale.y=.91
 let ring=mesh(new T.RingGeometry(1.12,2.36,256,150),new T.ShaderMaterial({side:T.DoubleSide,transparent:true,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;
 void main(){float a=length(p.xy);float v=.4+.10*sin(a*167.)+.035*sin(a*507.)+.06*cos(a*75.)+.05*sin(a*310.);
 v+=.26*smoothstep(1.43,1.53,a)-.25*smoothstep(1.84,1.85,a);
 if(a>1.88&&a<1.96)v*=.08;if(a>2.24)v*=.18;if(a>2.14&&a<2.16)v*=.15;
 float shade=(p.x>0.&&p.y>0.)?smoothstep(.50,.95,abs(.71*p.y-.704*p.x)):.99;
 vec3 c=mix(vec3(.49,.63,.84),vec3(1.,.85,.64),smoothstep(1.25,1.72,a));
 gl_FragColor=vec4(c*(.33+v*.84)*(.29+.71*shade),clamp(v*1.65,0.,1.)*smoothstep(1.12,1.3,a));}`}))
 ring.rotation.x=-pi/2
 let moon=mesh(new T.SphereGeometry(.105,52,32),new T.MeshStandardMaterial({color:0xc7baab,roughness:1}))
 group.rotation.order='ZXY';group.rotation.z=.35
 tick=()=>{group.rotation.x=.31+.035*sin(time*.45);moon.position.set(-1.48,.4+.12*cos(time*.22),1);cam.position.set(0,0,Math.max(8.32/(w/h),4.45));cam.lookAt(0,0,0)}
 }else if(id=='sat'){
 const g=new T.DodecahedronGeometry(1,0),m=new T.MeshStandardMaterial({roughness:.58,flatShading:true}),o=new T.InstancedMesh(g,m,2100),a=new T.Object3D()
 group.add(o)
 let pieces=Array.from({length:o.count},(_,i)=>{o.setColorAt(i,new T.Color().setHSL(.56+rand()*.05,.24,.48+rand()*.48));return [rand()*pi*2,3+rand()*3.5,(rand()-.5)*.28,.012+pow(rand(),4)*.123]})
 tick=()=>{pieces.forEach(([ang,r,y,s],i)=>{ang+=time*.24*(4/r)**1.5;a.position.set(cos(ang)*r,y,sin(ang)*r);a.rotation.set(i+time*.14,i*.7+time*.21,i);a.scale.set(s*1.22,s*.72,s);a.updateMatrix();o.setMatrixAt(i,a.matrix)});o.instanceMatrix.needsUpdate=true;cam.position.set(0,2.9-2.55*u,9.5-3.65*u);cam.lookAt(0,0,4.75)}
 }else if(id=='ven'){
 let cover=texture('ven'),map=texture('radar')
 const panel=mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{a:{value:cover},b:{value:map},k:{value:0}},vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D a,b;uniform float k;void main(){vec3 c=texture2D(a,v).rgb;if(v.x<k)c=texture2D(b,v).rgb;if(abs(v.x-k)<.005)c=vec3(.21,.85,.9);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`}))
 tick=()=>{panel.material.uniforms.k.value=u;cam.position.z=3.13}
 }else if(id=='jup'){
 mesh(new T.PlaneGeometry(5.55,4.68),new T.MeshBasicMaterial({map:texture('storm')}))
 let [a]=field(235,0xffe6ae,.042)
 tick=()=>{for(let i=0;i<a.count;i++){let b=i*3.93+time*.39+u*4.45,r=.18+(i%19)*.043;a.setXYZ(i,.94+r*cos(b)*.91-.17*r*sin(b),.98+.45*r*sin(b)+.53*r*cos(b),.04)}a.needsUpdate=true;cam.position.set(.91,.93,2.84)}
 }else{
 let N=154,g=new T.PlaneGeometry(10,10,N,N),a=g.attributes.position,cols=[],hot=id=='io',crater=id=='mer',pl=id=='plu',jet=id=='enc',mars=id=='mars',lunar=id=='moon',eu=id=='eur'
 let seeds=Array.from({length:73},()=>[rand()*10-5,rand()*10-5])
 for(let i=0;i<a.count;i++){
 let x=a.getX(i),y=a.getY(i),r=Math.hypot(x,y),n=noise(x,y),z=.08*n+.035*noise(x*5,y*5),co=new T.Color()
 if(mars||hot){let f=r+.04*n;z+=(hot?1.15:1.48)*exp(-f*f/(hot?1.6:3.1))-.52/(1+exp((f-.52)*27));co.setHSL(hot?.095:.046,hot?.65:.55,.36+.09*n+z*.12);if(hot&&f<.5)co.set(0xff6320)}
 if(lunar||crater){let f=r+n*.12,rad=crater?1.8:2.68,wall=exp(-pow((f-rad)/.4,2));z=z*(f<rad-.3?.22:2.1)+(crater?.94:.39)*wall+(f>rad?.22:0);co.setHSL(.6,.1,(f<rad?.29:.51)+n*.085);if(crater&&f<.9)co.set(0x9cddff)}
 if(jet||eu){let s=Math.abs(sin(x*2+y*.74+.16*n));z+=.18*s**.4;co.setHSL(.556,.32,.45+s*.38+n*.08)}
 if(pl){let m=100,b=100;for(let [X,Y] of seeds){let v=(x-X)**2+(y-Y)**2;if(v<m){b=m;m=v}else if(v<b)b=v}let edge=Math.min(1,(b-m)*6);z=.11*edge+z*.45;co.setHSL(.075,.32,.43+edge*.28+.05*n)}
 a.setZ(i,z);cols.push(co.r,co.g,co.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals()
 let ground=mesh(g,new T.MeshStandardMaterial({vertexColors:!eu,map:eu?texture('ice'):null,roughness:1}));ground.rotation.x=-pi/2
 let cloud;if(jet||hot)[cloud]=field(1450,hot?0xff9d51:0xc7f4ff,.027)
 if(hot){let glow=new T.PointLight(0xff4a0a,4,3);glow.position.y=1.35;group.add(glow)}
 tick=()=>{
 let ang=1.53-u*(lunar||eu||pl?1.02:1.32),dist=7-u*(mars||hot?1.5:3.1)
 if(crater){let b=u*2*pi;sun.position.set(sin(b)*6,.63,cos(b)*6);fill.intensity=.05;sc.children.find(l=>l.isHemisphereLight).intensity=.2;ang=1.12;dist=7.9;ground.receiveShadow=true;ground.castShadow=true;R.shadowMap.enabled=true;sun.castShadow=true;sun.shadow.bias=-.0008;sun.shadow.mapSize.set(1024,1024)}
 if(cloud){for(let i=0;i<cloud.count;i++){let t=(i*.371+time*.22+u*.8)%1,b=i*2.4,r=t*(.26+(i%25)/18);cloud.setXYZ(i,cos(b)*r+(jet?(i%3-1)*.62:0),jet?t*3.6:1+6.35*t*(1-t),r*sin(b))}cloud.needsUpdate=true}
 if(jet){sun.position.set(0,3,-5);fill.intensity=.3}
 let Y=hot?1.23:jet?1.14:mars?.64:0
 cam.position.set(.34*cos(ang)*dist,Y+sin(ang)*dist,cos(ang)*dist);cam.lookAt(0,Y,0)}
 }
 function draw(){w=host.clientWidth;h=host.clientHeight;if(!w||!h)return
 if(cam.aspect!==w/h||R.domElement.style.width!==w+'px'){R.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
 tick();R.render(sc,cam)}
 wait=draw
 function loop(ms){if(!paused&&ms-last>34&&!document.hidden){time+=Math.min(.075,(ms-last)/1000);last=ms;draw()}frame=requestAnimationFrame(loop)}
 let ro=new ResizeObserver(draw);ro.observe(host);draw();frame=requestAnimationFrame(loop)
 disposeScene=()=>{wait=()=>{};cancelAnimationFrame(frame);ro.disconnect();sc.traverse(o=>{o.geometry?.dispose();o.material?.dispose();o.dispose?.()});assets.forEach(a=>a.dispose());R.shadowMap.enabled=false;disposeScene=()=>{}}
 return {set(v){u=v;draw()},toggle(){paused=!paused;return paused}}
}
