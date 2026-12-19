"use client";

import {useEffect, useRef} from "react";

type Impulse = {x:number; y:number; start:number; click:boolean};

export function ReactiveGrid(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current!;
    const host=canvas.parentElement!;
    const context=canvas.getContext("2d");
    if(!context)return;
    const ctx=context;
    const paper=getComputedStyle(host).getPropertyValue("--paper");
    const impulses:Impulse[]=[];
    let frame=0;
    const resize=new ResizeObserver(()=>{
      const ratio=Math.min(2,devicePixelRatio);
      canvas.width=canvas.clientWidth*ratio;
      canvas.height=canvas.clientHeight*ratio;
      ctx.setTransform(ratio,0,0,ratio,0,0);
    });
    resize.observe(canvas);

    function draw(now:number){
      frame=0;
      const width=canvas.clientWidth,height=canvas.clientHeight;
      ctx.clearRect(0,0,width,height);
      const waves=[];
      for(let i=impulses.length-1;i>=0;i--){
        const p=impulses[i];
        const age=Math.max(0,now-p.start)/(p.click?1300:550);
        if(age>=1){impulses.splice(i,1);continue}
        waves.push({...p,radius:p.click?Math.min(width*.78,540)*(1-(1-age)**2):0,
          strength:(p.click?1:.35)*(1-age)**2});
      }
      if(!waves.length)return;
      // Replace the CSS grid only while a wave is travelling.
      ctx.fillStyle=paper;
      ctx.fillRect(0,0,width,height);
      const paths=Array.from({length:9},()=>new Path2D());
      for(const vertical of [true,false]){
        for(let line=0;line<(vertical?width:height);line+=38){
          let px=0,py=0;
          for(let step=-19;step<(vertical?height:width)+19;step+=9.5){
            const x=vertical?line:step,y=vertical?step:line;
            let dx=0,dy=0,light=0;
            for(const wave of waves){
              const a=x-wave.x,b=y-wave.y;
              const distance=Math.sqrt(a*a+b*b);
              const delta=distance-wave.radius;
              const influence=Math.max(0,1-Math.abs(delta)/(wave.click?86:165));
              const power=wave.strength*influence*influence;
              const shift=wave.click?power*34*Math.sin(delta*.056)/(distance+1):power*.65;
              dx+=a*shift;dy+=b*shift;light+=power;
            }
            const nx=x+.5+dx,ny=y+.5+dy;
            if(step>-19){
              const path=paths[Math.min(8,Math.round(light*10))];
              path.moveTo(px,py);path.lineTo(nx,ny);
              if(vertical&&step%38===0&&light>.14){
                ctx.fillStyle="rgba(255,85,32,"+Math.min(.9,light)+")";
                ctx.fillRect(nx-2,ny-2,4,4);
              }
            }
            px=nx;py=ny;
          }
        }
      }
      paths.forEach((path,i)=>{
        ctx.strokeStyle=i?"rgba(22,62,217,"+(.04+.05*i)+")":"#264c880a";
        ctx.stroke(path);
      });
      frame=requestAnimationFrame(draw);
    }

    function react(e:PointerEvent){
      const click=e.type==="pointerdown";
      const start=performance.now();
      const last=impulses.at(-1);
      if(!click&&last&&start-last.start<48)return;
      const rect=host.getBoundingClientRect();
      impulses.push({x:e.clientX-rect.left,y:e.clientY-rect.top,start,click});
      if(impulses.length>16)impulses.shift();
      if(!frame)frame=requestAnimationFrame(draw);
    }
    host.addEventListener("pointerdown",react);
    host.addEventListener("pointermove",react);
    return ()=>{
      resize.disconnect();
      cancelAnimationFrame(frame);
      host.removeEventListener("pointerdown",react);
      host.removeEventListener("pointermove",react);
    };
  },[]);
  return <canvas className="reactive-grid" ref={ref} aria-hidden="true"/>;
}
