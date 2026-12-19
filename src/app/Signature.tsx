"use client";

import {useEffect,useRef} from "react";

export function Signature({paused}:{paused:boolean}){
  const ref=useRef<HTMLCanvasElement>(null);
  const clock=useRef(0);
  useEffect(()=>{
    const canvas=ref.current!;
    const ctx=canvas.getContext("2d")!;
    let frame=0,last=0,visible=false,target=0,offset=0;
    const parent=canvas.parentElement!;
    function move(e:PointerEvent){
      target=(e.clientX/innerWidth-.5)*1.4;
    }
    function paint(now:number){
      if(!visible)return;
      if(!paused){
        frame=requestAnimationFrame(paint);
        clock.current+=Math.min(50,now-last)*.00042;
        offset+=(target-offset)*.06;
      }
      last=now;
      const t=clock.current;
      const w=canvas.width,h=canvas.height;
      ctx.clearRect(0,0,w,h);
      ctx.lineWidth=Math.max(1,w/1500);
      // A continuous folded ribbon, traced as parallel engraved lines.
      for(let i=0;i<104;i++){
        const k=i/103;
        ctx.strokeStyle=i%15===0?"#ff9167":"rgba(225,245,255,"+(.18+.38*k)+")";
        ctx.beginPath();
        for(let j=0;j<=230;j++){
          const u=j/230;
          const phase=u*6.28+k*1.8+t;
          const x=.52+.255*Math.sin(phase+offset)+.19*Math.sin(phase*2-t+k);
          const y=u+.12*Math.cos(phase*2.5+k*2-t*1.5);
          ctx.lineTo(x*w,(y*1.35-.17)*h);
        }
        ctx.stroke();
      }
    }
    const size=new ResizeObserver(()=>{
      const scale=Math.min(2,devicePixelRatio);
      canvas.width=canvas.clientWidth*scale;
      canvas.height=canvas.clientHeight*scale;
      cancelAnimationFrame(frame);paint(performance.now());
    });
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      cancelAnimationFrame(frame);paint(performance.now());
    });
    size.observe(canvas);observer.observe(canvas);
    parent.addEventListener("pointermove",move);
    return ()=>{
      parent.removeEventListener("pointermove",move);
      cancelAnimationFrame(frame);observer.disconnect();size.disconnect();
    };
  },[paused]);
  return <canvas className="signature" ref={ref} aria-hidden="true"/>;
}
