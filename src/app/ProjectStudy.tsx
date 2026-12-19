"use client";

import {useEffect, useRef, useState} from "react";
import {motion} from "framer-motion";
import {ArrowRight, Check} from "lucide-react";

const workflow = [
  ["Resume", "Project evidence", "Built a road measurement pipeline using Python, OpenCV and a CNN."],
  ["Job match", "Computer vision engineer", "The project shows image classification and measurement experience. It doesn’t establish how the model performs on new terrain."],
  ["Interview", "Practice question", "How would you evaluate your road measurements on imagery from a different altitude?"],
];

function CareerExample(){
  const [step,setStep]=useState(0);
  return <figure className="experiment">
    <figcaption>CareerForge.AI / Illustrative workflow</figcaption>
    <div className="choices">
      {workflow.map(([label],i)=><button key={label} aria-pressed={i===step} onClick={()=>setStep(i)}>{label}</button>)}
    </div>
    <motion.div className="evidence" key={step} initial={{opacity:0}} animate={{opacity:1}}>
      <small>0{step+1} / {workflow[step][1]}</small>
      <p>{workflow[step][2]}</p>
    </motion.div>
    <button className="advance" onClick={()=>setStep((step+1)%workflow.length)}>
      {step===2?"Restart example":"Next: "+workflow[step+1][0]} <ArrowRight size={16}/>
    </button>
  </figure>
}

function RoadExample(){
  const [stage,setStage]=useState(0);
  const [width,setWidth]=useState(8);
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const ctx=canvas.current!.getContext("2d")!;
    ctx.fillStyle=stage===0?"#1c3532":"#060d0e";
    ctx.fillRect(0,0,640,300);
    const path=new Path2D();
    path.moveTo(-20,244);
    path.bezierCurveTo(230,242,120,75,315,116);
    path.bezierCurveTo(510,157,463,55,660,47);
    ctx.strokeStyle=stage===0?"#667875":"#baf7e4";
    ctx.lineWidth=width*7;
    ctx.stroke(path);
    if(stage===0){
      ctx.setLineDash([12,10]);
      ctx.strokeStyle="#e3dabc";
      ctx.lineWidth=2;
      ctx.stroke(path);
      ctx.setLineDash([]);
      ctx.fillStyle="#09171570";
      for(let x=0;x<640;x+=32)for(let y=0;y<300;y+=32){
        ctx.fillRect(x,y,1,32);ctx.fillRect(x,y,32,1);
      }
    }
    if(stage===2){
      ctx.strokeStyle="#224b44";
      ctx.lineWidth=width*7-5;
      ctx.stroke(path);
      ctx.strokeStyle="#ffcd91";
      ctx.lineWidth=3;
      ctx.beginPath();
      ctx.moveTo(315,116);
      ctx.lineTo(305,164);
      ctx.lineTo(388,224);
      ctx.stroke();
      ctx.fillStyle="#ffcd91";
      ctx.font="24px monospace";
      ctx.fillText(width+" m",400,235);
    }
  },[stage,width]);
  return <figure className="experiment">
    <figcaption>Road detection / Synthetic example</figcaption>
    <div className="choices">{["Patches","Mask","Contours"].map((s,i)=>
      <button key={s} aria-pressed={stage===i} onClick={()=>setStage(i)}>{s}</button>)}</div>
    <canvas ref={canvas} width="640" height="300" aria-label="Illustration of a curved road at the selected processing stage"/>
    <label>Example width <input type="range" min={4} max={14} value={width} onChange={e=>setWidth(e.target.valueAsNumber)}/><output>{width} m</output></label>
  </figure>
}

function VotingExample(){
  const [layers,toggle]=useState([true,false]);
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const ctx=canvas.current!.getContext("2d")!;
    ctx.fillStyle="#07100f";
    ctx.fillRect(0,0,640,300);
    ctx.fillStyle="#a1f0d9";
    // Two complementary subpixel pairs reveal a check mark only when stacked.
    let seed=71;
    for(let x=0;x<80;x++)for(let y=0;y<37;y++){
      const mark=(x>=23&&x<35&&Math.abs(y-x+8)<3)||(x>=35&&x<=55&&Math.abs(y+x-61)<3);
      seed=seed*16807%2147483647;
      const first=seed%2;
      layers.forEach((shown,i)=>{
        if(!shown)return;
        const bit=i===1&&mark?1-first:first;
        ctx.fillRect(x*8+bit*4,y*8+2,4,4);
        ctx.fillRect(x*8+(1-bit)*4,y*8+6,4,4);
      });
    }
  },[layers]);
  return <figure className="experiment">
    <figcaption>Visual cryptography / Two-share example</figcaption>
    <div className="choices">{["Share A","Share B"].map((s,i)=>
      <button key={s} aria-pressed={layers[i]} onClick={()=>toggle(layers.map((v,k)=>k===i?!v:v))}>
        {layers[i]&&<Check size={14}/>}{s}</button>)}</div>
    <canvas ref={canvas} width="640" height="300" aria-label="Overlaid visual shares"/>
    <p aria-live="polite">{layers.every(Boolean)?"Both shares reveal the check mark.":layers.some(Boolean)?"One share shows only a pattern.":"No shares selected."}</p>
  </figure>
}

export function ProjectStudy({name}:{name:string}){
  switch(name){
    case "CareerForge.AI":return <CareerExample/>;
    case "Infrastructure Intelligence":return <RoadExample/>;
    case "Secure Voting System":return <VotingExample/>;
    default:return null;
  }
}
