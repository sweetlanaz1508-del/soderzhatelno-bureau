import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";

const host=document.getElementById("hero-3d-host");
if(host){
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(34,1,.1,100);
  camera.position.set(0,.15,7.8);

  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"high-performance"});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  renderer.setClearColor(0x000000,0);
  host.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffead7,0x171b22,2.1));
  const key=new THREE.DirectionalLight(0xffe2c4,4.2);key.position.set(-4,5,6);scene.add(key);
  const fill=new THREE.DirectionalLight(0xc4d8e5,2.2);fill.position.set(4,1,4);scene.add(fill);
  const rim=new THREE.PointLight(0xffa45f,34,14);rim.position.set(-2,1,-3);scene.add(rim);
  const under=new THREE.PointLight(0xffc18b,22,9);under.position.set(1,-2,3);scene.add(under);

  const root=new THREE.Group();scene.add(root);
  const sculpture=new THREE.Group();root.add(sculpture);

  const gold=new THREE.MeshStandardMaterial({color:0xc58a53,metalness:.9,roughness:.2});
  const paleGold=new THREE.MeshStandardMaterial({color:0xf0bd82,metalness:.82,roughness:.16});
  const glass=new THREE.MeshPhysicalMaterial({color:0xc4dce1,metalness:.05,roughness:.08,transmission:.82,thickness:.28,transparent:true,opacity:.28,clearcoat:1,side:THREE.DoubleSide,depthWrite:false});
  const add=(parent,geo,mat,pos=[0,0,0],rot=[0,0,0])=>{const m=new THREE.Mesh(geo,mat);m.position.set(...pos);m.rotation.set(...rot);parent.add(m);return m};
  const torus=(parent,r,t,mat,pos=[0,0,0],rot=[0,0,0])=>add(parent,new THREE.TorusGeometry(r,t,12,180),mat,pos,rot);
  const tube=(parent,pts,r,mat)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));return add(parent,new THREE.TubeGeometry(c,180,r,8,false),mat)};

  // Airy glass architecture and fine brass orbital lines.
  const architecture=new THREE.Group();sculpture.add(architecture);
  torus(architecture,2.05,.012,gold,[0,.02,-.55],[.85,.18,.2]);
  torus(architecture,2.38,.008,paleGold,[0,.02,-.7],[1.2,-.42,.12]);
  torus(architecture,1.7,.009,gold,[0,.04,-.35],[.3,.72,-.18]);
  const panel1=add(architecture,new THREE.CylinderGeometry(1.72,1.72,.035,96,1,true,Math.PI*.12,Math.PI*1.18),glass,[0,-.35,-.25],[.18,0,.2]);
  const panel2=add(architecture,new THREE.CylinderGeometry(1.42,1.42,.025,96,1,true,Math.PI*.95,Math.PI*1.05),glass,[0,.32,-.45],[.3,.1,-.24]);
  tube(architecture,[[-2.3,-.25,-.45],[-1.8,.8,-.3],[-.5,1.5,-.35],[.9,1.28,-.45],[2.1,.35,-.4],[2.2,-.7,-.3],[.8,-1.45,-.25],[-.8,-1.15,-.1]],.012,paleGold);
  const orbMat=new THREE.MeshPhysicalMaterial({color:0xffd5aa,metalness:.04,roughness:.025,transmission:.95,thickness:.55,transparent:true,opacity:.75,clearcoat:1});
  const orb=add(sculpture,new THREE.SphereGeometry(.34,64,48),orbMat,[1.28,-.9,.75]);
  torus(sculpture,.36,.01,paleGold,[1.28,-.9,.75],[.3,.25,.12]);
  const smallOrb=add(sculpture,new THREE.SphereGeometry(.075,32,24),orbMat,[-2.05,.85,.2]);

  // Real downloadable GLB model: sculptural glass bowl with an amber foot ring.
  const loader=new GLTFLoader();
  let model=null;
  loader.load("https://cdn.3dassets.dev/assets/29630/v1/model.glb",gltf=>{
    model=gltf.scene;
    const box=new THREE.Box3().setFromObject(model);
    const size=box.getSize(new THREE.Vector3());
    const center=box.getCenter(new THREE.Vector3());
    model.position.sub(center);
    const scale=3.15/Math.max(size.x,size.y,size.z);
    model.scale.setScalar(scale);
    model.position.y=-.12;
    model.rotation.set(.06,-.22,.02);
    model.traverse(o=>{
      if(o.isMesh){o.castShadow=true;o.receiveShadow=true;
        if(o.material){o.material.envMapIntensity=1.6;if(o.material.isMeshPhysicalMaterial){o.material.roughness=Math.min(o.material.roughness??.2,.16);o.material.clearcoat=1;}}
      }
    });
    sculpture.add(model);
  },undefined,error=>console.error("Could not load the selected GLB sculpture",error));

  // Soft stage shadow and floating highlights.
  const shadowMat=new THREE.MeshBasicMaterial({color:0x050708,transparent:true,opacity:.34});
  const shadow=add(sculpture,new THREE.CircleGeometry(1.55,96),shadowMat,[0,-1.62,-.4],[-Math.PI/2,0,0]);
  for(let i=0;i<24;i++){
    const a=i*2.399,r=2.45+(i%4)*.12;
    add(sculpture,new THREE.SphereGeometry(i%6===0?.026:.011,12,10),i%2?gold:paleGold,[Math.cos(a)*r,Math.sin(a)*r*.68,-.8+(i%3)*.15]);
  }

  const controls=document.createElement("div");controls.className="hero-zoom";
  controls.innerHTML='<button type="button" aria-label="Приблизить объект">+</button><button type="button" aria-label="Отдалить объект">−</button>';
  host.appendChild(controls);
  const [plus,minus]=controls.querySelectorAll("button");
  const note=document.createElement("div");note.className="hero-model-note";
  note.innerHTML='<span class="hero-model-index">3D-ОБЪЕКТ / 01</span><strong>Стеклянная форма</strong><small>Потяните, чтобы вращать · колесо — приблизить</small>';
  host.appendChild(note);

  let zoom=7.8,targetZoom=7.8,drag=false,lastX=0,lastY=0,rx=0,ry=0,targetX=0,targetY=0;
  const canvas=renderer.domElement;
  const resize=()=>{const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;camera.aspect=w/h;camera.position.z=zoom;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  canvas.addEventListener("pointerdown",e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointermove",e=>{if(!drag)return;targetY+=(e.clientX-lastX)*.006;targetX+=(e.clientY-lastY)*.005;lastX=e.clientX;lastY=e.clientY});
  const stop=()=>drag=false;canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
  canvas.addEventListener("wheel",e=>{e.preventDefault();targetZoom=THREE.MathUtils.clamp(targetZoom+e.deltaY*.005,5.8,12)},{passive:false});
  plus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom-1,5.8,12));
  minus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom+1,5.8,12));

  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock=new THREE.Clock();let alive=true,raf=0;
  const animate=()=>{if(!alive)return;raf=requestAnimationFrame(animate);const t=clock.getElapsedTime();
    zoom+=(targetZoom-zoom)*.075;camera.position.z=zoom;
    rx+=(targetX-rx)*.065;ry+=(targetY-ry)*.065;
    sculpture.rotation.x=rx+(reduced?0:Math.sin(t*.22)*.014);
    sculpture.rotation.y=ry+(reduced?0:t*.012);
    sculpture.rotation.z=reduced?0:Math.sin(t*.18)*.01;
    architecture.rotation.z=reduced?0:Math.sin(t*.2)*.014;
    if(model)model.rotation.y=-.22+ry+(reduced?0:Math.sin(t*.22)*.025);
    orb.position.y=-.9+(reduced?0:Math.sin(t*.7)*.035);
    renderer.render(scene,camera);
  };animate();
  window.addEventListener("beforeunload",()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();renderer.dispose()},{once:true});
}
