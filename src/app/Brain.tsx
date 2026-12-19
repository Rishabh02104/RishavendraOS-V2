"use client";

import { useEffect, useRef } from "react";
import {sculpt} from "./sculptures";
import * as T from "three";

export function Brain({paused,focus,view,reset,dark=false}:{dark?:boolean;paused:boolean;focus:number;view:number;reset:number}) {
  const canvas=useRef<HTMLCanvasElement>(null);
  const state=useRef({paused,focus,view,reset});
  useEffect(()=>{state.current={paused,focus,view,reset}},[paused,focus,view,reset]);
  useEffect(()=>{
    const el=canvas.current!;
    const controller=new AbortController();
    const {signal}=controller;
    let frame=0, visible=true, dirty=true;
    if(!el.getContext("webgl2",{alpha:true,antialias:true})){el.hidden=true;return}
    const renderer=new T.WebGLRenderer({canvas:el,alpha:true,antialias:true});
    const scene=new T.Scene();
    const camera=new T.OrthographicCamera(-1,1,1,-1,.01,20);
    camera.position.z=5;
    const group=new T.Group();
    scene.add(group);
    const time={value:0}, pixel={value:1}, weights={value:new T.Vector3()},intro={value:0}, mode={value:0};
    const extra={value:new T.Vector2()};
    const material=new T.ShaderMaterial({
      uniforms:{time,pixel,weights,extra,intro,mode,dark:{value:dark?1:0}},transparent:true,depthWrite:false,
      vertexShader:`
        attribute vec3 pages, terrain, shares, ink;
        uniform vec3 weights;
        uniform vec2 extra;
        uniform float time,pixel,intro,mode,dark;
        varying vec3 color; varying float opacity;
        void main(){
          vec3 p=position;
          float r=fract(sin(dot(p,vec3(27.1,32.9,9.7)))*4538.);
          float blend=dot(weights,vec3(1.))+extra.x+extra.y;
          float u=fract(float(gl_VertexID)*.618034);
          float angle=u*6.283185;
          float tier=floor(r*5.);
          float radius=.57-.103*tier+.038*(fract(r*5.)-.5);
          vec3 funnel=vec3(radius*cos(angle),.39-.195*tier+.035*sin(angle*3.+time),radius*sin(angle));
          float node=floor(r*6.)*1.047198;
          vec3 center=.47*vec3(cos(node),sin(node),.4*sin(2.*node));
          float arc=(u-.38)*6.283185/.62;
          vec3 network=center+.11*vec3(cos(arc),sin(arc),sin(r*900.));
          if(u<.38) network=center*(u/.38)+.014*sin(r*800.);
          float scatter=1.-smoothstep(0.,1.,intro*1.5-.5*r);
          p=p*(1.-blend)+pages*weights.x+terrain*weights.y+shares*weights.z+extra.x*funnel+extra.y*network;
          p.z+=weights.x*.052*sin(time*1.3+pages.y*6.+pages.x*4.)
              +weights.z*sign(shares.z)*.135*sin(time*1.4);
          float flow=sin(time*2.+p.y*6.+r*4.);
          p+=vec3(flow,cos(r*20.),sin(r*35.))*(scatter*.21+.15*blend*(1.-blend));
          float wave=sin(p.z*8.+p.y*3.-time*1.35);
          vec3 view=(modelMatrix*vec4(p,1.)).xyz;
          float nearSide=smoothstep(-.44,.48,view.z);
          float lit=pow(max(0.,wave),14.);
          float zone=dot(weights,ink)+extra.x*step(4.,tier)+extra.y*step(.96,sin(node+time));
          float pulse=smoothstep(1.,2.,mode);
          float wire=1.-abs(mode-1.);
          color=mix(vec3(.017,.055,.45),vec3(.08,.31,1.),nearSide*r+.22*lit);
          color=mix(color,mix(vec3(.09,.22,.85),vec3(.80,.94,1.),nearSide*r+.4*lit),dark);
          color=mix(color,vec3(1.,.30,.06),max(zone,pulse*lit*(1.-blend)));
          opacity=(.27+.72*nearSide)*(1.-wire*.89)*(1.-pulse*.55)+lit*pulse+zone;
          opacity=mix(opacity,(.21+.65*nearSide+.25*lit)*(1.+zone),blend);
          opacity*=1.-scatter;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=pixel*(1.45+1.5*r+lit*(1.+3.*pulse)+max(0.,zone)*1.1);
        }`,
      fragmentShader:`varying vec3 color; varying float opacity;
        void main(){vec2 p=gl_PointCoord-.5;gl_FragColor=vec4(color,opacity*exp(-10.*dot(p,p)));}`
    });
    const geometry=new T.BufferGeometry();
    const fibers=new T.BufferGeometry();
    const thread=new T.LineBasicMaterial({color:0x153ff5,transparent:true,opacity:.14,depthWrite:false});
    fetch('/brain.bin',{signal}).then(r=>r.arrayBuffer()).then(buffer=>{
      if(signal.aborted)return;
      const vertices=Float32Array.from(new Int16Array(buffer),v=>v/36000);
      geometry.setAttribute('position',new T.BufferAttribute(vertices,3));
      geometry.center();
      sculpt(geometry);
      intro.value=state.current.paused||dark?1:0;
      group.add(new T.Points(geometry,material));
      // Connect nearby samples in a spatial grid, avoiding long chords across folds.
      const buckets=new Map<number,number>();
      const segments:number[]=[];
      for(let i=0;i<vertices.length;i+=3){
        const x=vertices[i],y=vertices[i+1],z=vertices[i+2];
        const cell=Math.floor(x*21)+64*Math.floor(y*21)+4096*Math.floor(z*21);
        const j=buckets.get(cell);
        if(j!==undefined){
          if((x-vertices[j])**2+(y-vertices[j+1])**2+(z-vertices[j+2])**2<.00009)continue;
          segments.push(x,y,z,vertices[j],vertices[j+1],vertices[j+2]);
        }
        buckets.set(cell,i);
      }
      fibers.setAttribute('position',new T.Float32BufferAttribute(segments,3));
      group.add(new T.LineSegments(fibers,thread));
      dirty=true;
    }).catch(()=>{if(!signal.aborted)el.hidden=true});
    const resize=new ResizeObserver(()=>{
      const w=el.clientWidth,h=el.clientHeight;
      if(!w||!h)return;
      const ratio=Math.min(devicePixelRatio,1.75);
      renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
      const span=Math.max(1.46,1.65*h/w);
      camera.top=span/2;camera.bottom=-span/2;
      camera.right=span*w/h/2;camera.left=-camera.right;
      camera.updateProjectionMatrix();
      pixel.value=ratio*Math.max(.56,Math.min(1.15,Math.min(h,w)/610));
      dirty=true;
    });
    resize.observe(el);
    let yaw=1.12, pitch=.12, dragX=0,dragY=0;
    el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);dragX=e.clientX;dragY=e.clientY};
    el.onpointermove=e=>{
      if(!el.hasPointerCapture(e.pointerId))return;
      yaw+=(e.clientX-dragX)*.009;
      pitch=T.MathUtils.clamp(pitch+(e.clientY-dragY)*.006,-.95,.95);
      dragX=e.clientX;dragY=e.clientY;dirty=true;
    };
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true});
    observer.observe(el);
    let last=0,seen=0;
    const initialYaw=yaw;
    if(dark) weights.value.set(1,0,0);
    const target=new T.Vector3();
    const extraTarget=new T.Vector2();
    let pointer=0,tilt=0;
    el.addEventListener("pointermove",e=>{
      pointer=e.offsetX/el.clientWidth-.5;
    },{signal});
    el.addEventListener("pointerleave",()=>{pointer=0},{signal});
    function draw(now:number){
      frame=requestAnimationFrame(draw);
      const dt=Math.min(.18,(now-last)/1000);last=now;
      const current=state.current;
      if(seen!==current.reset){
        yaw=initialYaw;pitch=.12;time.value=0;seen=current.reset;dirty=true;
      }
      if(mode.value!==current.view){
        mode.value=current.paused?current.view:T.MathUtils.damp(mode.value,current.view,8,dt);
        if(Math.abs(mode.value-current.view)<.001)mode.value=current.view;
        
        dirty=true;
      }
      const f=current.focus;
      target.set(+(f===0),+(f===1),+(f===2));
      extraTarget.set(+(f===3),+(f===4));
      const w=weights.value;
      if(!visible || (current.paused&&!dirty&&w.equals(target)&&extra.value.equals(extraTarget)&&intro.value===1))return;
      dirty=false;
      if(!current.paused)time.value+=dt;
      intro.value=current.paused?1:Math.min(1,intro.value+dt*1.35);
      const mix=current.paused?1:1-Math.exp(-6*dt);
      w.lerp(target,mix);
      extra.value.lerp(extraTarget,mix);
      if(extra.value.distanceToSquared(extraTarget)<.000001)extra.value.copy(extraTarget);
      if(w.distanceToSquared(target)<.000001)w.copy(target);
      const base=1-w.x-w.y-w.z-extra.value.x-extra.value.y;
      thread.opacity=(.23+.39*(1-Math.abs(mode.value-1)))*base*intro.value;
      tilt=T.MathUtils.damp(tilt,current.paused?0:pointer,6,dt);
      group.scale.setScalar(1-.19*w.y-.09*w.x-.09*w.z);
      group.rotation.set(
        pitch+.05*Math.sin(time.value*.4)+w.y*.73+w.z*.14-w.x*.32+extra.value.x*.37,
        yaw+(base-1)*initialYaw+.25*Math.sin(time.value*.48)+tilt*.5-w.z*.42-w.y*.32,
        -.13+w.y*.13+w.z*.21);
      renderer.render(scene,camera);
    }
    frame=requestAnimationFrame(draw);
    return ()=>{
      controller.abort();cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();
      el.onpointerdown=el.onpointermove=null;
      fibers.dispose();thread.dispose();geometry.dispose();material.dispose();renderer.dispose();
    };
  },[dark]);
  return <canvas ref={canvas} className="brain" aria-label={focus<0?"3D particle brain":"Particle study: "+["folded pages","road survey","visual shares","hiring funnel","six-agent network"][focus]}/>;
}
