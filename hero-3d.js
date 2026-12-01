import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const host = document.getElementById("hero-3d-host");
if (host) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 100);
  camera.position.set(0, .12, 9.25);

  const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true, powerPreference:"high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.28;
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const world = new THREE.Group();
  scene.add(world);
  const sculpture = new THREE.Group();
  world.add(sculpture);

  const mat = {
    marble: new THREE.MeshStandardMaterial({color:0xe3d5c0, roughness:.31, metalness:.04}),
    marbleLight: new THREE.MeshStandardMaterial({color:0xf4e7d2, roughness:.28}),
    shadow: new THREE.MeshStandardMaterial({color:0xb8a28a, roughness:.62}),
    gold: new THREE.MeshStandardMaterial({color:0xb8793f, metalness:.86, roughness:.22}),
    goldLight: new THREE.MeshStandardMaterial({color:0xe0a66a, metalness:.78, roughness:.18}),
    glass: new THREE.MeshPhysicalMaterial({color:0xe6a66c, metalness:.08, roughness:.08, transmission:.9, thickness:.5, ior:1.48, transparent:true, opacity:.24, side:THREE.DoubleSide, clearcoat:1, depthWrite:false}),
    glassPale: new THREE.MeshPhysicalMaterial({color:0xf3d8b7, metalness:.04, roughness:.09, transmission:.82, thickness:.32, transparent:true, opacity:.19, side:THREE.DoubleSide, clearcoat:1, depthWrite:false}),
    crystal: new THREE.MeshPhysicalMaterial({color:0xffd7ad, metalness:.04, roughness:.035, transmission:.92, thickness:.8, ior:1.48, transparent:true, opacity:.75, clearcoat:1}),
    paper: new THREE.MeshStandardMaterial({color:0xc9a27e, roughness:.84, side:THREE.DoubleSide}),
    ink: new THREE.MeshStandardMaterial({color:0x795c43, roughness:.8})
  };

  const add=(parent,geo,material,pos=[0,0,0],rot=[0,0,0])=>{
    const m=new THREE.Mesh(geo,material);m.position.set(...pos);m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
  };
  const tube=(parent,points,r,material,segments=120)=>{
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return add(parent,new THREE.TubeGeometry(curve,segments,r,8,false),material);
  };
  const torus=(parent,r,t,material,pos=[0,0,0],rot=[0,0,0])=>add(parent,new THREE.TorusGeometry(r,t,12,160),material,pos,rot);

  // Classical marble head: softly sculpted cranium, jaw and neck.
  const headGeo=new THREE.SphereGeometry(1,128,96);
  const p=headGeo.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
    let xx=x*.91, yy=y*1.22, zz=z*.78;
    // forehead and cheek planes; tapered chin and broad temple
    const jaw=1-.19*Math.max(0,-y);
    xx*=jaw;
    zz*=1-.11*Math.max(0,-y);
    // subtle facial plane projecting forward
    const face=Math.max(0,z)*Math.max(0,1-Math.abs(x)*1.4);
    zz+=.105*face*Math.max(0,-y+.15);
    p.setXYZ(i,xx,yy,zz);
  }
  headGeo.computeVertexNormals();
  add(sculpture,headGeo,mat.marble,[0,.55,0]);

  // Neck and shoulders, cut like a museum fragment.
  const neck=add(sculpture,new THREE.CylinderGeometry(.43,.62,1.55,64,1,true),mat.marble,[0,-.85,-.02]);
  neck.rotation.z=-.05;
  const bust=add(sculpture,new THREE.SphereGeometry(1,80,48),mat.marble,[0,-1.62,-.04]);
  bust.scale.set(1.15,.42,.58);

  // Refined facial planes: tapered bridge, softly modeled nostrils, lips and chin.
  const noseGeo=(()=>{
    const rings=[[.56,.085,.69],[.40,.105,.78],[.20,.14,.88],[.08,.19,.91],[-.015,.12,.86]];
    const verts=[],idx=[],n=48;
    rings.forEach(([y,w,z],ri)=>{for(let i=0;i<n;i++){const a=i/n*Math.PI*2;verts.push(Math.cos(a)*w,y,z+Math.sin(a)*w*.48)}});
    for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n,c=(r+1)*n+i,d=(r+1)*n+(i+1)%n;idx.push(a,b,c,b,d,c)}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals();return g;
  })();
  add(sculpture,noseGeo,mat.marbleLight,[0,0,0]);
  const tip=add(sculpture,new THREE.SphereGeometry(1,48,32),mat.marbleLight,[0,.075,.88]);tip.scale.set(.145,.105,.13);
  for(const side of [-1,1]){
    const ala=add(sculpture,new THREE.SphereGeometry(1,32,24),mat.marble,[side*.12,.015,.83]);ala.scale.set(.09,.065,.08);
  }
  const upperLip=add(sculpture,new THREE.SphereGeometry(1,48,24),mat.marbleLight,[0,-.105,.795]);
  upperLip.scale.set(.205,.048,.075);
  const lowerLip=add(sculpture,new THREE.SphereGeometry(1,48,24),mat.marble,[0,-.185,.79]);
  lowerLip.scale.set(.18,.055,.065);
  const chin=add(sculpture,new THREE.SphereGeometry(1,48,32),mat.marble,[0,-.34,.67]);
  chin.scale.set(.30,.17,.17);
  for(const side of [-1,1]){
    const ear=add(sculpture,new THREE.SphereGeometry(1,48,32),mat.marble,[side*.82,.08,.015]);
    ear.scale.set(.16,.25,.12);
    // Recessed eyes with a sculpted upper lid; avoid dark graphic-looking eye patches.
    const eye=add(sculpture,new THREE.SphereGeometry(1,48,24),mat.shadow,[side*.33,.31,.625]);
    eye.scale.set(.155,.045,.025);
    const lid=add(sculpture,new THREE.SphereGeometry(1,48,24),mat.marbleLight,[side*.33,.365,.645]);
    lid.scale.set(.205,.065,.052);lid.rotation.z=side*.08;
    const lower=add(sculpture,new THREE.SphereGeometry(1,48,24),mat.marble,[side*.33,.265,.638]);
    lower.scale.set(.17,.028,.035);
    const brow=add(sculpture,new THREE.SphereGeometry(1,48,24),mat.marbleLight,[side*.34,.47,.64]);
    brow.scale.set(.24,.075,.075);brow.rotation.z=side*.1;
    // Dense, restrained curls form a continuous classical hair silhouette.
    for(let j=0;j<18;j++){
      const a=(j/18)*Math.PI*2;
      const x=Math.cos(a)*(.72+(j%3)*.025),z=Math.sin(a)*(.57+(j%4)*.018)-.025,y=.82+(j%4)*.065;
      const curl=new THREE.Group();curl.position.set(x,y,z);curl.rotation.set(.25*Math.sin(a),a,.3*Math.cos(a));sculpture.add(curl);
      torus(curl,.095+(j%3)*.009,.035,mat.marbleLight,[0,0,0],[.4,0,0]);
      tube(curl,[[0,.03,0],[.06,.10,.015],[.02,.17,.02],[-.06,.15,.015]],.027,mat.marble,24);
    }
  }
  // Additional swept locks across the top silhouette.
  for(let i=0;i<9;i++){
    const x=-.65+i*.16;
    tube(sculpture,[[x,.98,.1],[x-.06,1.22,.12],[x+.02,1.37,.08],[x+.13,1.28,.02]],.055,mat.marbleLight,36);
  }

  // Floating glass architecture: curved transparent panels around the bust.
  function curvedPanel(parent,rx,ry,z,angleStart,angleEnd,material,offsetY=0){
    const pts=[];
    for(let i=0;i<=72;i++){
      const a=angleStart+(angleEnd-angleStart)*i/72;
      pts.push(new THREE.Vector3(Math.cos(a)*rx,Math.sin(a)*ry+offsetY,z));
    }
    const curve=new THREE.CatmullRomCurve3(pts);
    const shape=new THREE.Shape();shape.moveTo(pts[0].x,pts[0].y);
    for(let i=1;i<pts.length;i++)shape.lineTo(pts[i].x,pts[i].y);
    const g=new THREE.ShapeGeometry(shape,72);
    const panel=add(parent,g,material,[0,0,0]);panel.material.side=THREE.DoubleSide;
    tube(parent,pts.map(v=>[v.x,v.y,z]),.012,mat.goldLight,100);
    return panel;
  }
  const architecture=new THREE.Group();sculpture.add(architecture);
  curvedPanel(architecture,1.62,1.35,-.42,-.18,Math.PI*1.58,mat.glass,-.5);
  curvedPanel(architecture,1.48,1.72,-.72,.28,Math.PI*1.72,mat.glassPale,.12);
  curvedPanel(architecture,1.78,1.12,.22,Math.PI*.95,Math.PI*1.88,mat.glass,.05);

  // Fine orbital brass lines, not a mechanical enclosure.
  const orbitGroup=new THREE.Group();sculpture.add(orbitGroup);
  torus(orbitGroup,2.18,.009,mat.gold,[0,.1,-.3],[.45,.15,.22]);
  torus(orbitGroup,2.48,.007,mat.goldLight,[0,.05,-.55],[1.05,-.38,.1]);
  torus(orbitGroup,1.78,.006,mat.gold,[0,.1,.25],[1.35,.6,-.2]);
  const satellite=add(orbitGroup,new THREE.SphereGeometry(.095,40,32),mat.crystal,[2.18,.72,-.12]);
  const glassOrb=add(sculpture,new THREE.SphereGeometry(.48,72,56),mat.crystal,[1.1,-1.05,.85]);
  torus(sculpture,.49,.012,mat.goldLight,[1.1,-1.05,.85],[.3,.2,.1]);

  // A small fan of floating editorial sheets to the right of the head.
  const sheets=new THREE.Group();sheets.position.set(1.34,.43,-.48);sculpture.add(sheets);
  for(let i=0;i<5;i++){
    const g=new THREE.Group();g.position.set(i*.075,i*.11,-i*.045);g.rotation.set(-.12,.06,-.16+i*.035);sheets.add(g);
    const page=add(g,new THREE.PlaneGeometry(.62,.96),mat.paper,[0,0,0]);
    page.position.z=i*.002;
    for(let k=0;k<5;k++){
      const y=.32-k*.13;
      tube(g,[[-.25,y,.012],[.02,y,.012],[.24,y,.012]],.003,mat.ink,16);
    }
  }

  // Sculptural amber ribbon sweeps through the installation.
  const ribbonPoints=[
    [-2.7,-.3,-.45],[-2.3,.65,-.35],[-1.35,1.35,-.2],[-.15,1.55,-.3],
    [1.15,1.12,-.45],[2.15,.25,-.5],[2.5,-.72,-.35],[1.8,-1.55,-.2],
    [.45,-1.68,-.18],[-.7,-1.15,.05],[-1.05,-.3,.2]
  ];
  tube(sculpture,ribbonPoints,.014,mat.goldLight,220);

  // A few suspended glass beads and glints in the negative space.
  const particles=new THREE.Group();sculpture.add(particles);
  for(let i=0;i<32;i++){
    const a=i*2.399, r=2.2+(i%5)*.15;
    add(particles,new THREE.SphereGeometry(i%7===0?.035:.012,16,12),i%3===0?mat.crystal:mat.goldLight,[Math.cos(a)*r,Math.sin(a)*r*.72,-.65+(i%4)*.18]);
  }

  scene.add(new THREE.HemisphereLight(0xffe8d2,0x21150f,1.8));
  const key=new THREE.DirectionalLight(0xffe4c7,4.1);key.position.set(-4,6,8);scene.add(key);
  const fill=new THREE.DirectionalLight(0xc9b19a,2.1);fill.position.set(5,1,6);scene.add(fill);
  const rim=new THREE.PointLight(0xff9c4b,38,16);rim.position.set(-3,1,-3);scene.add(rim);
  const warm=new THREE.PointLight(0xffc17b,28,12);warm.position.set(2,-2,4);scene.add(warm);

  const controls=document.createElement("div");controls.className="hero-zoom";
  controls.innerHTML='<button type="button" aria-label="Приблизить скульптуру">+</button><button type="button" aria-label="Отдалить скульптуру">−</button>';
  host.appendChild(controls);
  const [plus,minus]=controls.querySelectorAll("button");
  const note=document.createElement("div");note.className="hero-model-note";
  note.innerHTML='<span class="hero-model-index">АРТ-ОБЪЕКТ / 01</span><strong>Архитектура смыслов</strong><small>Потяните, чтобы вращать · колесо — приблизить</small>';
  host.appendChild(note);

  let zoom=9.25,targetZoom=9.25,drag=false,lastX=0,lastY=0,rx=0,ry=0,targetX=0,targetY=0;
  const canvas=renderer.domElement;
  const resize=()=>{const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;camera.aspect=w/h;camera.position.z=zoom;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  canvas.addEventListener("pointerdown",e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener("pointermove",e=>{if(!drag)return;targetY+=(e.clientX-lastX)*.006;targetX+=(e.clientY-lastY)*.005;lastX=e.clientX;lastY=e.clientY});
  const stop=()=>drag=false;
  canvas.addEventListener("pointerup",stop);canvas.addEventListener("pointercancel",stop);
  canvas.addEventListener("wheel",e=>{e.preventDefault();targetZoom=THREE.MathUtils.clamp(targetZoom+e.deltaY*.005,7.2,13.5)},{passive:false});
  plus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom-1.0,7.2,13.5));
  minus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom+1.0,7.2,13.5));

  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock=new THREE.Clock();let alive=true,raf=0;
  const animate=()=>{
    if(!alive)return;
    raf=requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    zoom+=(targetZoom-zoom)*.075;camera.position.z=zoom;
    rx+=(targetX-rx)*.065;ry+=(targetY-ry)*.065;
    sculpture.rotation.x=rx+(reduced?0:Math.sin(t*.22)*.018);
    sculpture.rotation.y=ry-.22+(reduced?0:t*.012);
    sculpture.rotation.z=reduced?0:Math.sin(t*.17)*.012;
    architecture.rotation.y=reduced?0:Math.sin(t*.2)*.035;
    orbitGroup.rotation.z=reduced?0:t*.018;
    sheets.rotation.y=reduced?0:Math.sin(t*.3)*.04;
    glassOrb.position.y=-1.05+(reduced?0:Math.sin(t*.8)*.035);
    renderer.render(scene,camera);
  };
  animate();
  window.addEventListener("beforeunload",()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();renderer.dispose()},{once:true});
}
