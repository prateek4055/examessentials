import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, useGLTF } from "@react-three/drei";
import { useInView, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import * as T from "three";
import "./skull-cinema.css";
import medanatLogo from "@/assets/apps/medanat.png";

const scenes = [
  [0, "Discover Human Anatomy", "Anatomy is meant to be explored."],
  [.12, "Every Bone Has a Story", "The frontal bone forms the forehead and orbital roofs. The paired parietal bones meet at the crown."],
  [.27, "Anatomy From Every Perspective", "Follow the temporal bones around the sides of the skull to the occipital bone at the back."],
  [.42, "Discover the Architecture of the Skull", "Eight cranial bones and fourteen facial bones separate to reveal the deeper sphenoid and ethmoid."],
  [.62, "Anatomy in Motion", "The temporomandibular joint combines rotation and translation to produce jaw opening."],
  [.76, "Explore Anatomy Your Way", "Continue into the atlas to rotate the specimen, select a bone and study it in isolation."],
  [.89, "Your Anatomy. Your Perspective.", "Take control of the skull in the MedAnat viewer."],
] as const;
const ramp = (p: number, a: number, b: number) => T.MathUtils.smoothstep(p, a, b);
// Offsets are fractions of the skull's largest dimension, in lateral, superior and anterior axes.
const paths: Record<string, [number, number, number]> = {
  Frontal:[0,.16,.13], Parietal:[.17,.15,-.03], Temporal:[.22,0,0], Occipital:[0,.04,-.20],
  Sphenoid:[0,.06,.02], Ethmoid:[0,.08,.10], Nasal:[.05,.03,.19], Maxilla:[.13,-.05,.15],
  Zygomatic:[.22,.02,.11], Lacrimal:[.09,.04,.13], Palatine:[.08,-.11,-.04],
  Inferior:[.09,-.04,.14], Vomer:[0,-.12,.09], Mandible:[0,-.20,.05],
};
const axis = new T.Vector3(1,0,0);
function Specimen({ time, reduced }: { time: MutableRefObject<number>; reduced: boolean }) {
  const {scene} = useGLTF("/models/medanat/skull/bones.glb", "/draco/");
  const root = useRef<T.Group>(null);
  const key = useRef<T.DirectionalLight>(null);
  const label = useRef<HTMLSpanElement>(null);
  const anchor = useRef<T.Group>(null);
  const rig = useMemo(() => {
    scene.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(scene);
    const center = bounds.getCenter(new T.Vector3());
    const size = bounds.getSize(new T.Vector3());
    const unit = Math.max(size.x,size.y,size.z);
    const ivory = new T.MeshStandardMaterial({color:"#e6ddcf",roughness:.78});
    const highlight = ivory.clone();
    highlight.color.set("#ffffff");
    highlight.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        float slope = smoothstep(-0.7, 0.8, normal.y);
        diffuseColor.rgb = mix(vec3(0.40, 0.009, 0.065), vec3(1.0, 0.30, 0.048), slope);
      `);
    };
    const parts: {mesh:T.Mesh; name:string; side:number; rest:T.Vector3; rotation:T.Quaternion; offset:T.Vector3; point:T.Vector3; delay:number}[] = [];
    const pivot = new T.Vector3();
    scene.traverse(node => {
      if (!(node instanceof T.Mesh)) return;
      const raw = node.name.replace(/^MedPhysio_Bone_/,"").split("_")[0];
      const name = ({Mandibular:"Mandible",Maxillary:"Maxilla",Stapes:"Temporal",Incus:"Temporal",Malleus:"Temporal",MedPhysio:"Occipital"} as Record<string,string>)[raw] ?? raw;
      const mesh = new T.Mesh(node.geometry, ivory);
      node.matrixWorld.decompose(mesh.position,mesh.quaternion,mesh.scale);
      mesh.position.sub(center).divideScalar(unit);
      mesh.scale.divideScalar(unit);
      mesh.updateMatrixWorld();
      const box = new T.Box3().setFromObject(mesh);
      const point = box.getCenter(new T.Vector3());
      const side = node.name.endsWith("_L") ? 1 : -1;
      const offset = new T.Vector3(...(paths[name] ?? [0,0,0] as const));
      offset.x *= side;
      if(raw === "Mandible") {
        // Locate each condylar head on the upper posterior, lateral ramus.
        const vertices = mesh.geometry.attributes.position;
        for(const sign of [-1,1]) {
          let best = -Infinity;
          const candidate = new T.Vector3(), head = new T.Vector3();
          for(let i=0;i<vertices.count;i++) {
            candidate.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);
            if(sign*candidate.x < (box.max.x-box.min.x)*.34) continue;
            const score = candidate.y - .8*candidate.z;
            if(score>best) { best=score; head.copy(candidate); }
          }
          pivot.addScaledVector(head,.5);
        }
      }
      const delay = /Frontal|Temporal|Parietal|Occipital/.test(name) ? 0 : /Ethmoid|Sphenoid/.test(name) ? .027 : .05;
      parts.push({mesh,name,side,rest:mesh.position.clone(),rotation:mesh.quaternion.clone(),offset,point,delay});
    });
    return {parts,pivot,ivory,highlight};
  },[scene]);
  useEffect(()=>()=>{rig.ivory.dispose();rig.highlight.dispose();},[rig]);
  const jaw = useMemo(()=>new T.Quaternion(),[]);
  useFrame(({camera,size})=>{
    if(!root.current) return;
    const chapter=scenes.reduce<number>((last,s,i)=>time.current>=s[0]?i:last,0);
    const p=reduced ? [0.1,0.21,0.37,0.56,0.70,0.83,1][chapter] : time.current;
    const narrow=size.width<760;
    const turn = reduced ? .42 : .58-.45*ramp(p,0,.12)+1.09*ramp(p,.15,.29)+1.8*ramp(p,.31,.405)-2.55*ramp(p,.42,.52)+.9*ramp(p,.60,.66)-.95*ramp(p,.75,.89);
    const travel = reduced ? 0 : ramp(p,.075,.16)-2*ramp(p,.265,.33)+ramp(p,.40,.46)-ramp(p,.57,.65)+2*ramp(p,.745,.82);
    const distance = (2.6-.54*ramp(p,0,.115)+.52*ramp(p,.40,.49)-.66*ramp(p,.58,.66)+.52*ramp(p,.84,1))*(narrow?1.13:1);
    camera.position.set(Math.sin(turn)*distance,.13+.38*ramp(p,.42,.50)-.42*ramp(p,.58,.67),Math.cos(turn)*distance);
    camera.lookAt(0,0,0);
    const horizontal = travel*(narrow?.045:.155)*distance*size.width/size.height;
    root.current.position.set(Math.cos(turn)*horizontal,0,-Math.sin(turn)*horizontal);
    if(key.current) key.current.intensity=1.1+2.1*ramp(p,0,.1);
    const opening = ramp(p,.648,.70)*(1-ramp(p,.711,.755));
    jaw.setFromAxisAngle(axis,opening*.34);
    const selected = p<.12?"":p<.18?"Frontal":p<.27?"Parietal":p<.345?"Temporal":p<.42?"Occipital":p<.49?"":p<.55?"Sphenoid":p<.61?"Ethmoid":p<.645?"":p<.76?"Mandible":"";
    let attached=false;
    for(const part of rig.parts) {
      const {mesh,rest,rotation}=part;
      const spread=ramp(p,.42+part.delay,.50+part.delay)*(1-ramp(p,.605,.645));
      mesh.position.copy(rest).addScaledVector(part.offset,spread);
      mesh.quaternion.copy(rotation);
      if(part.name==="Mandible" && opening>0) {
        mesh.position.sub(rig.pivot).applyQuaternion(jaw).add(rig.pivot);
        mesh.position.z+=.038*opening*opening;
        mesh.position.y-=.018*opening*opening;
        mesh.quaternion.premultiply(jaw);
      }
      mesh.material=part.name===selected?rig.highlight:rig.ivory;
      if(!attached && part.name===selected && (selected!=="Parietal" && selected!=="Temporal" || part.side===1) && anchor.current) {
        anchor.current.position.copy(part.point).addScaledVector(part.offset,spread);
        if(selected==="Mandible") anchor.current.position.sub(rig.pivot).applyQuaternion(jaw).add(rig.pivot);
        attached=true;
      }
    }
    if(label.current) { label.current.hidden=!attached; label.current.textContent=selected; }
  });
  return <><hemisphereLight args={["#fffbef","#525872",1.3]}/><directionalLight ref={key} position={[3,4,4]}/><directionalLight position={[-3,2,-3]} intensity={2} color="#a4ccdc"/>
    <group ref={root}>{rig.parts.map(({mesh},i)=><primitive key={i} object={mesh}/>)}<group ref={anchor}><Html center style={{pointerEvents:"none"}}><span ref={label} hidden className="sc-label"/></Html></group></group></>;
}

export default function SkullCinema() {
  const target=useRef<HTMLElement>(null), time=useRef(0);
  const [index,setIndex]=useState(0);
  const reduced=Boolean(useReducedMotion());
  const visible=useInView(target);
  useEffect(()=>{
    function sync() {
      if(!target.current) return;
      const box=target.current.getBoundingClientRect();
      time.current=T.MathUtils.clamp((64-box.top)/Math.max(1,box.height-(window.innerHeight-64)),0,1);
      setIndex(scenes.reduce<number>((last,s,i)=>time.current>=s[0]?i:last,0));
    }
    sync(); window.addEventListener("scroll",sync,{passive:true});window.addEventListener("resize",sync);
    return ()=>{window.removeEventListener("scroll",sync);window.removeEventListener("resize",sync);};
  },[]);
  return <section className="sc-track" id="cinematic-tour" ref={target}><div className="sc-screen" data-scene={index}>
    <div className="sc-canvas"><Canvas frameloop={visible?"always":"never"} dpr={[1,1.5]} camera={{position:[0,0,2.6],fov:37}} fallback={<p>Read the tour or open the anatomy atlas below.</p>}>
      <Suspense fallback={null}><Specimen time={time} reduced={reduced}/></Suspense></Canvas></div>
    <div className="sc-copy" key={index}>{index===0
      ? <div className="sc-brand-reveal"><img src={medanatLogo} alt="" /><strong>MedAnat</strong></div>
      : <small>MedAnat / Skull atlas</small>}<h2>{scenes[index][1]}</h2><p>{scenes[index][2]}</p>
    {index>=5 && <Link to="/medanat/explore/skull">Explore 3D Anatomy →</Link>}</div>
  </div></section>;
}
