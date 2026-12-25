'use client';
import {useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {LandDataset,Records,Plot,statusColors,landColors,centroid,Point} from '@/lib/model';
export default function Layout3D({dataset,records,selection,scheme,visible,onSelect}:{dataset:LandDataset;records:Records;selection:number|null;scheme:'land'|'status';visible:Record<string,boolean>;onSelect:(p:Plot)=>void}){
 const host=useRef<HTMLDivElement>(null);const [failed,setFailed]=useState(false);const callback=useRef(onSelect);callback.current=onSelect;
 const selectionRef=useRef(selection);selectionRef.current=selection;const renderRef=useRef<{meshes:Map<number,THREE.Mesh>;scene:THREE.Scene}|null>(null);
 useEffect(()=>{const el=host.current;if(!el)return;let renderer:THREE.WebGLRenderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch{setFailed(true);return}
 const scene=new THREE.Scene();scene.background=new THREE.Color('#edf0e9');const camera=new THREE.PerspectiveCamera(42,1,.1,4000);
 camera.position.set(620,780,830);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=170;controls.maxDistance=2300;controls.update();
 scene.add(new THREE.HemisphereLight(0xffffff,0x61776c,2.7));const light=new THREE.DirectionalLight(0xffffff,2.8);light.position.set(-250,600,380);scene.add(light);
 const [vx,vy,w,h]=dataset.viewBox;const factor=600/Math.max(w,h);const xpos=(p:Point)=>(p[0]-vx-w/2)*factor;const zpos=(p:Point)=>(p[1]-vy-h/2)*factor;
 const geo=new THREE.PlaneGeometry(w*factor+100,h*factor+100);const groundMat=new THREE.MeshStandardMaterial({color:'#cfd9cc',roughness:1});const ground=new THREE.Mesh(geo,groundMat);ground.rotation.x=-Math.PI/2;ground.position.y=-1;scene.add(ground);
 const meshes=new Map<number,THREE.Mesh>();const pickables:THREE.Mesh[]=[];const disposables:THREE.Texture[]=[];
 function surface(points:Point[],color:string,depth:number,base:number){const shape=new THREE.Shape();points.forEach((p,i)=>i?shape.lineTo(xpos(p),-zpos(p)):shape.moveTo(xpos(p),-zpos(p)));shape.closePath();const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false});g.rotateX(-Math.PI/2);const mat=new THREE.MeshStandardMaterial({color,roughness:.9});const mesh=new THREE.Mesh(g,mat);mesh.position.y=base;scene.add(mesh);return mesh}
 function label(p:Plot){const c=document.createElement('canvas');c.width=128;c.height=64;const ctx=c.getContext('2d')!;ctx.font='bold 38px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#172638';ctx.fillText(String(p.id),64,32);const t=new THREE.CanvasTexture(c);disposables.push(t);const m=new THREE.SpriteMaterial({map:t,transparent:true,depthTest:false});const sp=new THREE.Sprite(m);const cen=centroid(p.polygon);sp.position.set(xpos(cen),9,zpos(cen));sp.scale.set(14,7,1);scene.add(sp)}
 for(const f of dataset.features){if(!visible[f.kind])continue;surface(f.polygon,landColors[f.kind]||'#899b92',f.kind==='water'?0.5:1,0)}
 if(visible.plot){for(const p of dataset.plots){const mesh=surface(p.polygon,scheme==='status'?statusColors[records[p.id]?.status||'Not specified']:landColors.plot,2.3,1.5);mesh.userData.plot=p;meshes.set(p.id,mesh);pickables.push(mesh);const edge=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),new THREE.LineBasicMaterial({color:0x56665b,transparent:true,opacity:.65}));mesh.add(edge);label(p)}}
 renderRef.current={meshes,scene};renderer.setPixelRatio(Math.min(2,devicePixelRatio));el.appendChild(renderer.domElement);
 const resize=()=>{const w=el.clientWidth,h=el.clientHeight;renderer.setSize(w,h);camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix()};const ro=new ResizeObserver(resize);ro.observe(el);resize();
 const ray=new THREE.Raycaster();let startX=0,startY=0;const down=(e:PointerEvent)=>{startX=e.clientX;startY=e.clientY};const up=(e:PointerEvent)=>{if(Math.hypot(e.clientX-startX,e.clientY-startY)>6)return;const b=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);const hit=ray.intersectObjects(pickables,false)[0];if(hit)callback.current(hit.object.userData.plot)};
 renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointerup',up);
 let frame=0;const loop=()=>{for(const [id,m] of meshes){const material=m.material as THREE.MeshStandardMaterial;material.emissive.set(id===selectionRef.current?'#164f63':'#000000');material.emissiveIntensity=id===selectionRef.current ? .45 : 0;}controls.update();renderer.render(scene,camera);frame=requestAnimationFrame(loop)};loop();
 return()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();scene.traverse(o=>{const m=o as THREE.Mesh;if(m.geometry)m.geometry.dispose();if(m.material){for(const x of Array.isArray(m.material)?m.material:[m.material])x.dispose()}});disposables.forEach(t=>t.dispose());renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointerup',up);renderer.dispose();renderer.domElement.remove();renderRef.current=null};
 },[dataset,records,scheme,visible]);
 return failed?<div className="webgl-fallback">WebGL is unavailable on this device. Switch to the interactive 2D layout.</div>:<div ref={host} className="layout3d" aria-label="3D schematic layout. Drag to orbit, scroll to zoom and click to select a plot."/>
}
