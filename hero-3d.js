import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const host = document.getElementById("hero-3d-host");
if (host) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.1, 12.4);

  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true, powerPreference:"high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const rig = new THREE.Group();
  rig.position.set(.05, -.05, 0);
  scene.add(rig);
  const sculpture = new THREE.Group();
  sculpture.position.set(.05, -.12, 0);
  rig.add(sculpture);

  const mat = {
    porcelain:new THREE.MeshPhysicalMaterial({color:0xf1f4f3,metalness:.12,roughness:.2,clearcoat:1,clearcoatRoughness:.12}),
    pearl:new THREE.MeshPhysicalMaterial({color:0xcbd8dc,metalness:.52,roughness:.2,clearcoat:1}),
    chrome:new THREE.MeshPhysicalMaterial({color:0x9caeb4,metalness:.9,roughness:.17,clearcoat:1}),
    graphite:new THREE.MeshPhysicalMaterial({color:0x26363d,metalness:.72,roughness:.24}),
    champagne:new THREE.MeshPhysicalMaterial({color:0xc6b99f,metalness:.78,roughness:.2}),
    glass:new THREE.MeshPhysicalMaterial({color:0xc7e9ed,metalness:.05,roughness:.07,transmission:.82,thickness:.42,ior:1.38,transparent:true,opacity:.76,clearcoat:1}),
    tape:new THREE.MeshPhysicalMaterial({color:0x9ed6df,metalness:.2,roughness:.13,transmission:.42,thickness:.16,transparent:true,opacity:.76,iridescence:1,iridescenceIOR:1.32,iridescenceThicknessRange:[100,520],side:THREE.DoubleSide,clearcoat:1}),
    glow:new THREE.MeshStandardMaterial({color:0xc6f5fa,emissive:0x79c5d2,emissiveIntensity:1.4,roughness:.25})
  };
  const add=(parent,geometry,material,pos=[0,0,0],rot=[0,0,0])=>{
    const o=new THREE.Mesh(geometry,material);o.position.set(...pos);o.rotation.set(...rot);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
  };
  const tube=(parent,pts,r,material,segments=160)=>{
    const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));
    return add(parent,new THREE.TubeGeometry(c,segments,r,10,false),material);
  };
  const torus=(parent,r,t,material,pos=[0,0,0],rot=[0,0,0])=>add(parent,new THREE.TorusGeometry(r,t,16,128),material,pos,rot);
  const rounded=(parent,w,h,d,r,material,pos,bevel=.04)=>{
    const s=new THREE.Shape(),x=w/2,y=h/2,q=Math.min(r,x*.48,y*.48);
    s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
    const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:6,bevelSize:bevel,bevelThickness:bevel,curveSegments:28});g.center();
    return add(parent,g,material,pos);
  };

  // An abstract, continuous shoulder-and-neck sculpture: deliberately not a human bust.
  const torso = new THREE.Group(); sculpture.add(torso);
  const torsoGeo = new THREE.SphereGeometry(1,96,64);
  const torsoMesh=add(torso,torsoGeo,mat.porcelain,[0,-1.45,-.18]);
  torsoMesh.scale.set(1.82,.62,.56);
  torsoMesh.rotation.z=-.035;
  const shoulderL=add(torso,new THREE.SphereGeometry(1,64,48),mat.porcelain,[-1.05,-1.12,-.08]);
  shoulderL.scale.set(.92,.46,.52); shoulderL.rotation.z=.25;
  const shoulderR=add(torso,new THREE.SphereGeometry(1,64,48),mat.porcelain,[1.05,-1.12,-.08]);
  shoulderR.scale.set(.92,.46,.52); shoulderR.rotation.z=-.25;
  const neckGeo=new THREE.LatheGeometry([
    new THREE.Vector2(.42,0),new THREE.Vector2(.39,.16),new THREE.Vector2(.31,.38),
    new THREE.Vector2(.28,.68),new THREE.Vector2(.31,.98),new THREE.Vector2(.39,1.2)
  ],96);
  add(torso,neckGeo,mat.pearl,[0,-.9,.02]);
  torus(torso,.34,.028,mat.champagne,[0,.27,.03]);

  // Precision-machined recorder head.
  const deck=new THREE.Group();deck.position.set(0,1.1,.12);deck.rotation.set(-.045,-.08,-.025);sculpture.add(deck);
  rounded(deck,2.92,1.86,.62,.28,mat.pearl,[0,0,0],.075);
  rounded(deck,2.78,1.72,.13,.23,mat.chrome,[0,0,.34],.04);
  rounded(deck,2.67,1.61,.12,.2,mat.porcelain,[0,0,.42],.035);
  rounded(deck,2.02,.91,.05,.12,mat.graphite,[0,.08,.505],.03);
  rounded(deck,1.94,.83,.035,.1,mat.glass,[0,.08,.54],.02);
  // Cassette reels with layered machined rings and central hubs.
  for(const x of [-.55,.55]){
    add(deck,new THREE.CylinderGeometry(.315,.315,.075,96),mat.champagne,[x,.1,.59],[Math.PI/2,0,0]);
    torus(deck,.27,.023,mat.chrome,[x,.1,.635]);
    add(deck,new THREE.CylinderGeometry(.19,.19,.035,72),mat.pearl,[x,.1,.65],[Math.PI/2,0,0]);
    add(deck,new THREE.CylinderGeometry(.065,.065,.045,48),mat.graphite,[x,.1,.68],[Math.PI/2,0,0]);
    for(let k=0;k<9;k++){
      const a=k*Math.PI*2/9;
      const slot=rounded(deck,.025,.095,.012,.012,mat.chrome,[x+Math.cos(a)*.135,.1+Math.sin(a)*.135,.69],.005);
      slot.rotation.z=a;
    }
  }
  tube(deck,[[-.55,.1,.71],[-.28,-.1,.71],[0,-.14,.71],[.28,-.1,.71],[.55,.1,.71]],.012,mat.champagne,64);
  for(let i=0;i<5;i++) rounded(deck,.19,.075,.065,.03,i===2?mat.champagne:mat.chrome,[-.68+i*.34,-.59,.49],.015);
  // Fine speaker grille, inset controls, and engraved line.
  for(let row=0;row<3;row++)for(let col=0;col<12;col++){
    add(deck,new THREE.CircleGeometry(.012,12),mat.graphite,[-1.12+col*.055,.65+row*.055,.495]);
  }
  rounded(deck,.82,.018,.018,.008,mat.champagne,[0,.78,.5],.004);
  for(const x of [-1.42,1.42])rounded(deck,.045,1.12,.12,.02,mat.champagne,[x,0,-.02],.012);

  // Magnetic tape unfolds into two flowing, translucent sculptural membranes.
  const ribbonGroup=new THREE.Group();sculpture.add(ribbonGroup);
  function ribbon(points,width,material,phase=0){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,"catmullrom",.42);
    const frames=curve.computeFrenetFrames(260,false),v=[],uv=[],idx=[];
    for(let i=0;i<=260;i++){
      const t=i/260,p=curve.getPointAt(t),n=frames.normals[i],b=frames.binormals[i];
      const w=width*(.82+.18*Math.sin(t*Math.PI*4+phase));
      for(let j=0;j<2;j++){const side=j?1:-1;const q=p.clone().addScaledVector(b,side*w/2).addScaledVector(n,Math.sin(t*16+phase)*.018);v.push(q.x,q.y,q.z);uv.push(t,j)}
    }
    for(let i=0;i<260;i++){const a=i*2;idx.push(a,a+1,a+2,a+1,a+3,a+2)}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(v,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return add(ribbonGroup,g,material);
  }
  ribbon([[1.03,.1,.64],[1.75,.08,.52],[2.45,.5,.2],[2.82,1.28,-.12],[2.58,2.12,-.38],[1.7,2.64,-.6],[.55,2.53,-.65],[-.3,1.96,-.55],[-.4,1.18,-.32],[.28,.7,-.1],[1.25,.72,.08],[1.95,1.28,.3],[1.92,2.08,.48],[1.18,2.48,.52],[.32,2.13,.42],[-.05,1.38,.25],[.42,.55,.24]],.24,mat.tape,.4);
  const secondTape=mat.tape.clone();secondTape.color.set(0xe6f4f5);secondTape.opacity=.46;secondTape.transmission=.55;
  ribbon([[1.1,.08,.68],[2.12,-.1,.22],[3.02,.35,-.2],[3.25,1.25,-.45],[2.9,2.25,-.6],[2.05,2.9,-.75],[.95,2.78,-.62],[.18,2.12,-.3],[.2,1.28,.05],[1.08,.92,.26],[1.92,1.25,.42],[2.2,2.0,.55],[1.55,2.58,.65],[.62,2.36,.56],[.12,1.6,.38],[.65,.82,.4]],.105,secondTape,1.3);
  tube(ribbonGroup,[[1.02,.1,.7],[1.42,.05,.68],[1.88,.12,.58]],.016,mat.champagne,60);

  // Six distinct glass "meaning nodes" arranged along the unfolding tape.
  const serviceNames=["Исследование","Позиционирование","Смысловая архитектура","Редакционное управление","Коммерческая упаковка","PR и коммуникации"];
  const serviceAnchors=["#module/research","#module/position","#module/content","#module/editorial","#module/packaging","#module/communication"];
  const nodePoints=[[2.55,.55,.2],[2.7,1.95,-.34],[1.35,2.62,-.55],[-.18,1.9,-.35],[1.9,1.05,.35],[.45,2.18,.5]];
  const interactive=[];
  nodePoints.forEach((p,i)=>{
    const g=new THREE.Group();g.position.set(...p);g.rotation.set(i*.21,i*.43,i*.68);sculpture.add(g);
    const shell=add(g,new THREE.IcosahedronGeometry(.16,2),mat.glass);
    shell.scale.set(1.12,.82,.58);
    const ring=torus(g,.19,.012,mat.champagne,[0,0,0],[Math.PI/2,0,0]);
    const core=add(g,new THREE.SphereGeometry(.045,24,18),mat.glow);
    g.userData={index:i,shell,core,ring};interactive.push(g);
    // Fine radial links visually bind each node into the same information field.
    tube(sculpture,[[p[0]*.68,p[1]*.68,p[2]*.68],p],.006,mat.pearl,36);
  });

  // Floating filaments and tiny suspended points: restrained, gallery-like.
  const halo=new THREE.Group();sculpture.add(halo);
  const haloA=new THREE.MeshBasicMaterial({color:0x9fcbd3,transparent:true,opacity:.28});
  const haloB=new THREE.MeshBasicMaterial({color:0xc9b99c,transparent:true,opacity:.38});
  torus(halo,3.25,.008,haloA,[0,.5,-.8],[.34,.2,.12]);
  torus(halo,3.5,.006,haloB,[0,.5,-.9],[1,-.42,.22]);
  for(let i=0;i<42;i++){
    const a=i*2.399,r=2.55+(i%6)*.12;
    add(halo,new THREE.SphereGeometry(i%6===0?.022:.009,12,10),i%4===0?mat.glow:mat.champagne,[Math.cos(a)*r,Math.sin(a)*r*.7,-.62+(i%5)*.14]);
  }

  scene.add(new THREE.HemisphereLight(0xf7fcff,0x89979d,2.2));
  const key=new THREE.DirectionalLight(0xffffff,4.2);key.position.set(-4,7,9);scene.add(key);
  const fill=new THREE.DirectionalLight(0xc9edf4,2.4);fill.position.set(6,1,5);scene.add(fill);
  const rim=new THREE.PointLight(0xa6dce8,48,18);rim.position.set(-4,2,-3);scene.add(rim);
  const warm=new THREE.PointLight(0xffe4c7,26,16);warm.position.set(3,-2,4);scene.add(warm);
  const soft=new THREE.PointLight(0xffffff,18,12);soft.position.set(0,4,3);scene.add(soft);

  // Quiet interaction hint and zoom controls.
  const controls=document.createElement("div");controls.className="hero-zoom";
  controls.innerHTML='<button type="button" aria-label="Приблизить объект">+</button><button type="button" aria-label="Отдалить объект">−</button>';
  host.appendChild(controls);
  const [plus,minus]=controls.querySelectorAll("button");
  const note=document.createElement("div");note.className="hero-model-note";
  note.innerHTML='<span class="hero-model-index">ОБЪЕКТ 01 / 06</span><strong>Медиаприёмник</strong><small>Потяните, чтобы вращать · колесо — приблизить</small>';
  host.appendChild(note);
  const canvas=renderer.domElement;
  let zoom=12.4,targetZoom=12.4,dragging=false,lastX=0,lastY=0,rx=0,ry=0,targetX=0,targetY=0,mobile=false,hovered=-1;
  const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const resize=()=>{const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;mobile=w/h<.8;if(!dragging){targetZoom=zoom=mobile?17.5:12.4;}camera.aspect=w/h;camera.position.z=zoom;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const down=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)};
  const move=e=>{
    if(dragging){targetY+=(e.clientX-lastX)*.006;targetX+=(e.clientY-lastY)*.005;lastX=e.clientX;lastY=e.clientY;return;}
    const r=canvas.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;
    raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(interactive.map(g=>g.userData.shell),false);
    const next=hits.length?interactive.findIndex(g=>g.userData.shell===hits[0].object):-1;
    if(next!==hovered){hovered=next;canvas.style.cursor=next>=0?"pointer":"grab";note.querySelector(".hero-model-index").textContent=next>=0?("НАПРАВЛЕНИЕ 0"+(next+1)):"ОБЪЕКТ 01 / 06";note.querySelector("strong").textContent=next>=0?serviceNames[next]:"Медиаприёмник";}
  };
  const up=()=>{dragging=false};
  const wheel=e=>{e.preventDefault();targetZoom=THREE.MathUtils.clamp(targetZoom+e.deltaY*.006,mobile?13.2:8.2,mobile?23:17.5)};
  const click=e=>{
    if(dragging)return;
    const r=canvas.getBoundingClientRect();pointer.x=((e.clientX-r.left)/r.width)*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;
    raycaster.setFromCamera(pointer,camera);const hits=raycaster.intersectObjects(interactive.map(g=>g.userData.shell),false);
    if(hits.length){const n=interactive.findIndex(g=>g.userData.shell===hits[0].object);if(n>=0)location.hash=serviceAnchors[n];}
  };
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("click",click);canvas.addEventListener("wheel",wheel,{passive:false});
  plus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom-1.35,mobile?13.2:8.2,mobile?23:17.5));
  minus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom+1.35,mobile?13.2:8.2,mobile?23:17.5));

  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock=new THREE.Clock();let raf=0,alive=true;
  const animate=()=>{
    if(!alive)return;raf=requestAnimationFrame(animate);const t=clock.getElapsedTime();
    zoom+=(targetZoom-zoom)*.075;camera.position.z=zoom;
    rx+=(targetX-rx)*.07;ry+=(targetY-ry)*.07;
    sculpture.rotation.x=rx+(reduced?0:Math.sin(t*.2)*.018);
    sculpture.rotation.y=ry+(reduced?0:t*.027);
    sculpture.rotation.z=reduced?0:Math.sin(t*.16)*.012;
    ribbonGroup.rotation.z=reduced?0:Math.sin(t*.24)*.018;
    halo.rotation.y=reduced?0:-t*.012;
    interactive.forEach((g,i)=>{
      g.position.z=nodePoints[i][2]+(reduced?0:Math.sin(t*.7+i)*.025);
      g.rotation.y=(reduced?0:t*.1)+i*.43;
      const active=i===hovered?1.55:1;
      g.userData.core.scale.setScalar(active*(1+(reduced?0:Math.sin(t*1.4+i)*.07)));
      g.userData.shell.material= i===hovered ? mat.tape : mat.glass;
    });
    renderer.render(scene,camera);
  };
  animate();
  window.addEventListener("beforeunload",()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();renderer.dispose();scene.traverse(o=>{o.geometry?.dispose();if(o.material&&!Array.isArray(o.material))o.material.dispose()})},{once:true});
}
