import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

const host = document.getElementById("hero-3d-host");
if (host) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 0.2, 12.8);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(renderer.domElement);

  const rig = new THREE.Group();
  scene.add(rig);
  const sculpture = new THREE.Group();
  sculpture.position.set(-0.35, -0.12, 0);
  rig.add(sculpture);

  const pearl = new THREE.MeshPhysicalMaterial({ color: 0xe8edf0, metalness: 0.28, roughness: 0.24, clearcoat: 0.95, clearcoatRoughness: 0.16 });
  const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xf7f8f6, metalness: 0.12, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.12 });
  const silver = new THREE.MeshPhysicalMaterial({ color: 0xaebbc4, metalness: 0.88, roughness: 0.2, clearcoat: 0.8 });
  const champagne = new THREE.MeshPhysicalMaterial({ color: 0xc7b99e, metalness: 0.82, roughness: 0.22, clearcoat: 1 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x35434b, metalness: 0.78, roughness: 0.22 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xbfe3ec, metalness: 0.08, roughness: 0.08, transmission: 0.72, thickness: 0.35, ior: 1.42, transparent: true, opacity: 0.78, clearcoat: 1 });
  const tapeMat = new THREE.MeshPhysicalMaterial({ color: 0x9bd6df, metalness: 0.22, roughness: 0.14, transmission: 0.28, thickness: 0.12, transparent: true, opacity: 0.72, iridescence: 1, iridescenceIOR: 1.32, iridescenceThicknessRange: [120, 480], side: THREE.DoubleSide, clearcoat: 1 });
  const glowMat = new THREE.MeshStandardMaterial({ color: 0xb8e9f0, emissive: 0x8bcbd9, emissiveIntensity: 1.2, metalness: 0.2, roughness: 0.25 });

  function add(parent, geometry, material, position = [0,0,0], rotation = [0,0,0]) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position); mesh.rotation.set(...rotation);
    mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
  }
  function roundedBox(parent, w, h, d, r, material, position, bevel = 0.055) {
    const s = new THREE.Shape();
    const x=w/2, y=h/2, q=Math.min(r,x*.48,y*.48);
    s.moveTo(-x+q,-y); s.lineTo(x-q,-y); s.quadraticCurveTo(x,-y,x,-y+q);
    s.lineTo(x,y-q); s.quadraticCurveTo(x,y,x-q,y); s.lineTo(-x+q,y);
    s.quadraticCurveTo(-x,y,-x,y-q); s.lineTo(-x,-y+q); s.quadraticCurveTo(-x,-y,-x+q,-y);
    const g = new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSegments:5,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:18});
    g.center();
    return add(parent,g,material,position);
  }
  function tube(parent, points, radius, material, tubular=100) {
    const curve = new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    return add(parent,new THREE.TubeGeometry(curve,tubular,radius,12,false),material);
  }
  function torus(parent, r, tubeRadius, material, position=[0,0,0], rotation=[0,0,0], segments=128) {
    return add(parent,new THREE.TorusGeometry(r,tubeRadius,18,segments),material,position,rotation);
  }
  function cylinder(parent, rTop, rBottom, h, material, position, rotation=[Math.PI/2,0,0], segments=64) {
    return add(parent,new THREE.CylinderGeometry(rTop,rBottom,h,segments,1),material,position,rotation);
  }

  // A fragment of a human silhouette: sculptural shoulders and a narrow, elegant neck.
  const torsoShape = new THREE.Shape();
  torsoShape.moveTo(-1.95,-1.45);
  torsoShape.bezierCurveTo(-1.9,-.8,-1.52,-.36,-.9,-.2);
  torsoShape.bezierCurveTo(-.58,-.12,-.54,.22,-.5,.48);
  torsoShape.lineTo(.5,.48);
  torsoShape.bezierCurveTo(.54,.22,.58,-.12,.9,-.2);
  torsoShape.bezierCurveTo(1.52,-.36,1.9,-.8,1.95,-1.45);
  torsoShape.bezierCurveTo(1.25,-1.82,-1.25,-1.82,-1.95,-1.45);
  const torsoGeo = new THREE.ExtrudeGeometry(torsoShape,{depth:.66,bevelEnabled:true,bevelSegments:8,bevelSize:.16,bevelThickness:.16,curveSegments:32});
  torsoGeo.center();
  add(sculpture,torsoGeo,porcelain,[0,-1.18,-.15]);
  const neck = new THREE.Mesh(new THREE.LatheGeometry([
    new THREE.Vector2(.44,0),new THREE.Vector2(.43,.18),new THREE.Vector2(.34,.48),
    new THREE.Vector2(.3,.78),new THREE.Vector2(.33,1.12),new THREE.Vector2(.42,1.35)
  ],96),pearl);
  neck.position.set(0,-.35,.02); neck.castShadow=true; sculpture.add(neck);
  torus(sculpture,.39,.035,champagne,[0,.02,.03],[0,0,0]);

  // Recorder head: a carefully machined, rounded portable tape instrument.
  const deck = new THREE.Group();
  deck.position.set(0,1.58,.05);
  deck.rotation.set(-.055,-.09,-.025);
  sculpture.add(deck);
  roundedBox(deck,3.18,2.05,.62,.28,pearl,[0,0,0],.075);
  roundedBox(deck,3.02,1.9,.11,.24,silver,[0,0,.34],.045);
  roundedBox(deck,2.88,1.77,.12,.2,porcelain,[0,0,.42],.035);

  // Glass cassette window with visible spools and tape path.
  roundedBox(deck,2.18,1.02,.045,.12,dark,[0,.12,.505],.035);
  roundedBox(deck,2.1,.94,.035,.1,glass,[0,.12,.535],.025);
  for (const x of [-.59,.59]) {
    cylinder(deck,.34,.34,.08,champagne,[x,.15,.595],[Math.PI/2,0,0]);
    torus(deck,.285,.025,silver,[x,.15,.65],[0,0,0]);
    cylinder(deck,.205,.205,.035,pearl,[x,.15,.665],[Math.PI/2,0,0]);
    cylinder(deck,.075,.075,.045,dark,[x,.15,.69],[Math.PI/2,0,0]);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      const slot=roundedBox(deck,.035,.12,.012,.016,silver,[x+Math.cos(a)*.145,.15+Math.sin(a)*.145,.712],.006);
      slot.rotation.z=a;
    }
  }
  tube(deck,[[-.59,.15,.72],[-.3,-.04,.72],[0,-.08,.72],[.3,-.04,.72],[.59,.15,.72]],.012,champagne,64);
  // Recessed controls, metal keys and precision details.
  for(let i=0;i<5;i++){
    const x=-.72+i*.36;
    roundedBox(deck,.23,.095,.075,.04,i===2?champagne:silver,[x,-.66,.49],.018);
  }
  for(const x of [-1.25,1.25]){
    cylinder(deck,.035,.035,.045,champagne,[x,-.69,.49],[Math.PI/2,0,0],32);
    cylinder(deck,.012,.012,.05,dark,[x,-.69,.52],[Math.PI/2,0,0],24);
  }
  // Fine speaker perforations and side rails.
  for(let row=0;row<4;row++) for(let col=0;col<11;col++){
    const x=-1.22+col*.075, y=.68+row*.055;
    const hole=add(deck,new THREE.CircleGeometry(.012,12),dark,[x,y,.495]);
  }
  for(const x of [-1.57,1.57]){
    roundedBox(deck,.055,1.28,.18,.025,champagne,[x,0,-.05],.018);
    for(let i=0;i<4;i++) cylinder(deck,.018,.018,.035,silver,[x,-.48+i*.32,.12],[Math.PI/2,0,0],24);
  }
  // A narrow inlaid identity line: restrained, like a precision instrument.
  roundedBox(deck,1.04,.025,.025,.01,champagne,[0,.87,.505],.008);

  // Magnetic tape becomes a translucent orbital sculpture, not a decorative ring.
  const ribbonGroup = new THREE.Group();
  sculpture.add(ribbonGroup);
  const ribbonPaths = [
    [[1.15,.18,.65],[1.85,.12,.52],[2.45,.65,.22],[2.65,1.55,-.1],[2.2,2.38,-.42],[1.05,2.62,-.7],[-.1,2.22,-.8],[-.65,1.55,-.62],[-.28,.95,-.42],[.65,.68,-.2],[1.55,1.02,.12],[1.92,1.82,.32],[1.38,2.45,.5],[.35,2.52,.42],[-.5,1.95,.22],[-.62,1.05,.02],[-.15,.48,.08],[.55,.22,.28]],
    [[1.1,.12,.62],[2.15,-.05,.2],[2.95,.55,-.25],[3.08,1.55,-.45],[2.55,2.45,-.62],[1.55,2.95,-.8],[.42,2.7,-.55],[-.35,2.1,-.18],[-.15,1.35,.05],[.7,.98,.25],[1.5,1.25,.4],[1.78,1.95,.58],[1.1,2.55,.62],[.15,2.32,.55],[-.3,1.55,.35],[.25,.88,.4]]
  ];
  function makeRibbon(points,width,material,phase=0){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,"catmullrom",.42);
    const frames=curve.computeFrenetFrames(240,false), verts=[],uv=[],indices=[];
    const n=240;
    for(let i=0;i<=n;i++){
      const t=i/n, p=curve.getPointAt(t), normal=frames.normals[i], binormal=frames.binormals[i];
      const w=width*(.78+.22*Math.sin(t*Math.PI*5+phase));
      for(let j=0;j<2;j++){
        const side=j===0?-1:1;
        const v=p.clone().addScaledVector(binormal,side*w*.5).addScaledVector(normal,Math.sin(t*18+phase)*.018);
        verts.push(v.x,v.y,v.z);uv.push(t,j);
      }
    }
    for(let i=0;i<n;i++){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2)}
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
    return add(ribbonGroup,g,material);
  }
  makeRibbon(ribbonPaths[0],.23,tapeMat,.3);
  makeRibbon(ribbonPaths[1],.11,new THREE.MeshPhysicalMaterial({color:0xe3f4f5,metalness:.35,roughness:.16,transparent:true,opacity:.58,iridescence:1,side:THREE.DoubleSide,clearcoat:1}),1.4);
  tube(ribbonGroup,[[1.08,.18,.69],[1.5,.12,.66],[1.9,.18,.55]],.018,champagne,48);

  // Six tiny glass capsules embedded in the information flow.
  const nodes = [];
  const nodePoints = [
    [2.48,.72,.18],[2.35,2.18,-.35],[.82,2.58,-.67],[-.48,1.76,-.45],[1.72,1.22,.25],[.35,2.28,.5]
  ];
  nodePoints.forEach((p,i)=>{
    const g=new THREE.Group();g.position.set(...p);g.rotation.z=i*.72;sculpture.add(g);
    const capsule=add(g,new THREE.CapsuleGeometry(.105,.23,8,20),glass);
    capsule.rotation.z=Math.PI/2;
    torus(g,.095,.012,champagne,[0,0,.02],[Math.PI/2,0,0],48);
    const core=add(g,new THREE.SphereGeometry(.045,24,18),glowMat);
    nodes.push(g);
  });

  // A quiet halo and a few suspended particles give the piece depth.
  const halo = new THREE.Group(); sculpture.add(halo);
  const haloMat = new THREE.MeshBasicMaterial({color:0x9bcbd4,transparent:true,opacity:.34});
  torus(halo,3.18,.008,haloMat,[0,.45,-.75],[.35,.22,.1]);
  torus(halo,3.42,.006,new THREE.MeshBasicMaterial({color:0xc7b99e,transparent:true,opacity:.5}),[0,.45,-.8],[1.0,-.4,.25]);
  for(let i=0;i<34;i++){
    const a=i*2.399, r=2.4+(i%7)*.14;
    const p=[Math.cos(a)*r,Math.sin(a)*r*.72,-.65+(i%5)*.18];
    add(halo,new THREE.SphereGeometry(i%5===0?.025:.012,12,10),i%4===0?glowMat:champagne,p);
  }

  // Light, gallery-like environment.
  scene.add(new THREE.HemisphereLight(0xf5fbff,0x87939b,2.0));
  const key = new THREE.DirectionalLight(0xffffff,4.0); key.position.set(-4,7,9); key.castShadow=true; scene.add(key);
  const fill = new THREE.DirectionalLight(0xc4e6f1,2.1); fill.position.set(6,1,5); scene.add(fill);
  const rim = new THREE.PointLight(0xa7dce9,42,18); rim.position.set(-4,2,-3); scene.add(rim);
  const warm = new THREE.PointLight(0xffdfbd,28,16); warm.position.set(3,-2,4); scene.add(warm);

  const floor = add(scene,new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.12}),[0,-3.1,0],[-Math.PI/2,0,0]);
  floor.receiveShadow=true;
  renderer.shadowMap.enabled=false;

  let zoom=12.8,targetZoom=12.8,dragging=false,lastX=0,lastY=0,rx=0,ry=0,targetX=0,targetY=0;
  const canvas=renderer.domElement;
  let mobileLayout=false;\n  const resize=()=>{const w=host.clientWidth||innerWidth,h=host.clientHeight||innerHeight;mobileLayout=w/h<.8;if(!dragging){zoom=targetZoom=mobileLayout?19.2:12.8;}camera.aspect=w/h;camera.position.z=zoom;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
  const observer=new ResizeObserver(resize);observer.observe(host);resize();
  const down=e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)};
  const move=e=>{if(!dragging)return;targetY+=(e.clientX-lastX)*.006;targetX+=(e.clientY-lastY)*.005;lastX=e.clientX;lastY=e.clientY};
  const up=()=>dragging=false;
  const wheel=e=>{e.preventDefault();targetZoom=THREE.MathUtils.clamp(targetZoom+e.deltaY*.006,mobileLayout?13.5:8.2,mobileLayout?25:17.5)};
  canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("wheel",wheel,{passive:false});
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clock=new THREE.Clock();let raf=0,alive=true;
  function animate(){
    if(!alive)return;raf=requestAnimationFrame(animate);
    const t=clock.getElapsedTime();zoom+=(targetZoom-zoom)*.075;camera.position.z=zoom;
    rx+=(targetX-rx)*.07;ry+=(targetY-ry)*.07;
    sculpture.rotation.x=rx+(reduced?0:Math.sin(t*.22)*.025);
    sculpture.rotation.y=ry+(reduced?0:t*.035);
    sculpture.rotation.z=Math.sin(t*.17)*.018;
    ribbonGroup.rotation.z=reduced?0:Math.sin(t*.28)*.025;
    nodes.forEach((n,i)=>{n.position.z=nodePoints[i][2]+(reduced?0:Math.sin(t*.8+i)*.035);n.rotation.y=reduced?0:t*.18+i});
    halo.rotation.y=reduced?0:-t*.018;
    renderer.render(scene,camera);
  }
  animate();

  // Zoom buttons are kept separate from the canvas so they remain accessible.
  const controls=document.createElement("div");
  controls.className="hero-zoom";
  controls.innerHTML='<button type="button" aria-label="Приблизить объект">+</button><button type="button" aria-label="Отдалить объект">−</button>';
  host.appendChild(controls);
  const [plus,minus]=controls.querySelectorAll("button");
  plus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom-1.3,mobileLayout?13.5:8.2,mobileLayout?25:17.5));
  minus.addEventListener("click",()=>targetZoom=THREE.MathUtils.clamp(targetZoom+1.3,mobileLayout?13.5:8.2,mobileLayout?25:17.5));

  window.addEventListener("beforeunload",()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();renderer.dispose()},{once:true});
}
