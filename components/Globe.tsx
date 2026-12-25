'use client';
import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {feature} from 'topojson-client';
import landTopology from 'world-atlas/land-110m.json';
import {Globe2,Map as MapIcon,RotateCcw,ArrowUpRight} from 'lucide-react';

function buildMap():HTMLCanvasElement{
 const c=document.createElement('canvas');c.width=2048;c.height=1024;const ctx=c.getContext('2d')!;
 const g=ctx.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'#122533');g.addColorStop(.5,'#183d4d');g.addColorStop(1,'#0f2839');ctx.fillStyle=g;ctx.fillRect(0,0,c.width,c.height);
 const xy=([lng,lat]:number[])=>[(lng+180)/360*c.width,(90-lat)/180*c.height];
 const drawRing=(ring:number[][])=>{ctx.beginPath();for(let i=0;i<ring.length;i++){let [x,y]=xy(ring[i]);if(i===0||Math.abs(ring[i][0]-ring[i-1][0])>180)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.closePath();ctx.fill();ctx.stroke()};
 ctx.fillStyle='#527567';ctx.strokeStyle='#93b29a';ctx.lineWidth=1.4;
 const fc=feature(landTopology as never,(landTopology as any).objects.land as never) as any;
 for(const f of fc.type==='FeatureCollection'?fc.features:[fc]){const geom=f.geometry;if(geom.type==='MultiPolygon')for(const poly of geom.coordinates)drawRing(poly[0]);else if(geom.type==='Polygon')drawRing(geom.coordinates[0]);}
 ctx.strokeStyle='rgba(207,233,227,.14)';ctx.lineWidth=1;
 for(let lon=-180;lon<=180;lon+=30){const x=xy([lon,0])[0];ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,c.height);ctx.stroke()}
 for(let lat=-60;lat<=60;lat+=30){const y=xy([0,lat])[1];ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(c.width,y);ctx.stroke()}
 const [x,y]=xy([78,22]);ctx.fillStyle='rgba(88,225,177,.20)';ctx.beginPath();ctx.arc(x,y,33,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#93f2c8';ctx.lineWidth=4;ctx.beginPath();ctx.arc(x,y,13,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#e0ffeb';ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fill();return c;
}
export default function Globe({onOpen}:{onOpen:()=>void}){
 const mount=useRef<HTMLDivElement>(null);const flat=useRef<HTMLCanvasElement>(null);
 const [mode,setMode]=useState<'3D'|'2D'>('3D');const [error,setError]=useState(false);const [reset,setReset]=useState(0);
 useEffect(()=>{
  if(mode!=='2D'&&!error)return;const canvas=flat.current;if(!canvas)return;const source=buildMap();const ctx=canvas.getContext('2d')!;canvas.width=2048;canvas.height=1024;
  // Center the full-world map on India. No political boundaries are drawn.
  const shift=Math.round((78/360)*2048);ctx.drawImage(source,-shift,0);ctx.drawImage(source,2048-shift,0);
 },[mode,error,reset]);
 useEffect(()=>{
  if(mode!=='3D'||error||!mount.current)return;
  const el=mount.current;let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{setError(true);return}
  const scene=new THREE.Scene();const camera=new THREE.PerspectiveCamera(42,1,.1,100);const lon=(78+180)/360*2*Math.PI;const lat=22*Math.PI/180;
  camera.position.set(-Math.cos(lon)*Math.cos(lat)*3.4,Math.sin(lat)*3.4,Math.sin(lon)*Math.cos(lat)*3.4);
  const tex=new THREE.CanvasTexture(buildMap());tex.colorSpace=THREE.SRGBColorSpace;
  const geometry=new THREE.SphereGeometry(1,96,64);const material=new THREE.MeshStandardMaterial({map:tex,roughness:1,metalness:0});const ball=new THREE.Mesh(geometry,material);scene.add(ball);
  scene.add(new THREE.AmbientLight(0xc7e5ee,1.8));const sun=new THREE.DirectionalLight(0xf4ffe9,2.3);sun.position.copy(camera.position).add(new THREE.Vector3(1,2,0));scene.add(sun);
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(1.025,72,48),new THREE.MeshBasicMaterial({color:0x60b4cf,transparent:true,opacity:.09,side:THREE.BackSide}));scene.add(atmosphere);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));el.appendChild(renderer.domElement);const controls=new OrbitControls(camera,renderer.domElement);controls.enablePan=false;controls.minDistance=2.35;controls.maxDistance=6;controls.enableDamping=true;controls.dampingFactor=.09;
  const resize=()=>{const w=el.clientWidth,h=el.clientHeight;camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix();renderer.setSize(w,h)};const ro=new ResizeObserver(resize);ro.observe(el);resize();
  let frame=0;const loop=()=>{controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(loop)};loop();
  return()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();geometry.dispose();material.dispose();tex.dispose();atmosphere.geometry.dispose();(atmosphere.material as THREE.Material).dispose();renderer.dispose();renderer.domElement.remove()};
 },[mode,reset,error]);
 return <section className="earth-card">
  <div className="earth-grid"/><div className="earth-top"><div><div className="eyebrow"><span className="live-dot"/> India workspace</div><h2>Explore the land.<br/>Understand every plot.</h2><p>Open the reference plan or import a private layout dataset.</p></div>
  <div className="seg dark"><button className={mode==='3D'&&!error?'active':''} onClick={()=>{setError(false);setMode('3D')}}><Globe2 size={15}/>3D</button><button className={mode==='2D'||error?'active':''} onClick={()=>setMode('2D')}><MapIcon size={15}/>2D</button><button title="Reset globe" aria-label="Reset globe" onClick={()=>setReset(i=>i+1)}><RotateCcw size={15}/></button></div></div>
  <div className="earth-render">{mode==='2D'||error?<canvas ref={flat} className="flat-map" aria-label="Generalized world land map centered on India"/>:<div ref={mount} className="globe-stage" aria-label="Interactive 3D Earth, drag to rotate and scroll to zoom"/>}</div>
  <div className="earth-bottom"><div className="earth-region"><span className="region-dot"/><div><strong>India</strong><small>Only active region · schematic location</small></div></div><button className="primary" onClick={onOpen}>Open reference layout <ArrowUpRight size={16}/></button></div>
  <small className="earth-credit">Generalized Natural Earth land outlines · no political boundaries or parcel geolocation{error?' · WebGL unavailable, 2D fallback':''}</small>
 </section>
}
