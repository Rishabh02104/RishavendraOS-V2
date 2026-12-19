import * as T from "three";

// Reuse each brain sample across all three prints so interrupted morphs stay continuous.
export function sculpt(geometry:T.BufferGeometry) {
  const count=geometry.getAttribute("position").count;
  const pages=new Float32Array(count*3);
  const terrain=new Float32Array(count*3);
  const shares=new Float32Array(count*3);
  const ink=new Float32Array(count*3);
  let seed=271;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let i=0;i<count;i++){
    let u=random()-.5,v=random()-.5;
    // Fan of curled sheets with typeset lines on the top page.
    const sheet=i%9;
    const angle=(sheet-4)*.154;
    const edge=i%5;
    if(edge===0)u=Math.sign(u)*.5;
    if(edge===1)v=Math.sign(v)*.5;
    const x=u*.78,y=v*1.03+.21;
    pages.set([x*Math.cos(angle)+y*Math.sin(angle),y*Math.cos(angle)-x*Math.sin(angle)-.19,
      sheet*.056-.23+.17*Math.sin(5*x+angle*2)+.38*v*v],i*3);
    const rule=sheet===8&&Math.abs(u)<.39&&v<.32&&v>-.4&&Math.sin(v*115)>-.2;
    ink[i*3]=sheet===8&&v>.34&&u<.08&&u>-.39&&v<.43?1:rule?-.94:edge<2?.12:sheet===8?-.25:-.55;
    u=random()-.5;
    v=random()-.5;

    // Survey strips, with tighter samples along the two road edges.
    const z=v*1.48, path=.19*Math.sin(z*5+.6);
    const a=i%7===0?path+(i%2?1:-1)*(.049+random()*.004):u*1.45;
    const d=Math.abs(a-path);
    const hill=(.16*Math.sin(6*a+z*3)+.09*Math.cos(z*9-4*a)+.055*Math.sin(14*a+z*6));
    terrain.set([a,hill*T.MathUtils.smoothstep(d,.05,.42)+.045*Math.cos(z*6),z],i*3);
    ink[i*3+1]=d<.055?1:Math.cos(z*245)>.35?0:-.89;

    // Offset halftone plates. The tick is distributed across both layers.
    const side=i%2?1:-1;
    const col=Math.floor((u+.5)*52),row=Math.floor((v+.5)*52);
    const tick=col>9&&col<43&&Math.abs(row-14-Math.abs(col-21))<3;
    const bit=((col*379+row*137+col*row*23)%101)<50;
    shares.set([u*1.02+side*.11,v*1.02,side*.21],i*3);
    ink[i*3+2]=tick?1:bit===(side>0)?-.15:-.98;
  }
  for(const [key,values] of Object.entries({pages,terrain,shares,ink}))
    geometry.setAttribute(key,new T.BufferAttribute(values,3));
}
