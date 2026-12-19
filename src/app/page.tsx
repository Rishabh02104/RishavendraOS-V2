"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {MotionConfig, motion} from "framer-motion";
import {ArrowDown,ArrowUpRight,Pause,Play,Menu,X,ArrowUp,Search,RotateCcw,Download,FileText} from "lucide-react";
import { studies } from "@/data/studies";
import { Signature } from "./Signature";
import { Brain } from "./Brain";
import { ReactiveGrid } from "./ReactiveGrid";
import { ProjectStudy } from "./ProjectStudy";
import "./portfolio.css";

const email="rishavendrasharma9353@gmail.com";
const resume="/Rishavendra-Sharma.pdf";
const github="https://github.com/Rishabh02104";
const linkedin="https://www.linkedin.com/in/rishavendra-sharma-94b8ba286/";
const projectLinks:Record<string,{pin:string;repo:string;demo?:string;figure:string}>={
  "CareerForge.AI":{pin:"CareerForge.AI",repo:"Careerforge-ai",demo:"https://careerforge-ai-red.vercel.app/",figure:"Paper trail"},
  "Infrastructure Intelligence":{pin:"Road detection",repo:"drone-binary-terrain-mapping",demo:"https://roadmap-road-measurement.streamlit.app/",figure:"Contour survey"},
  "Secure Voting System":{pin:"Secure voting",repo:"secure-voting",demo:"https://secure-voting-iota.vercel.app/",figure:"Visual shares"},
  "HireFlow":{pin:"HireFlow",repo:"HireFlow",figure:"Hiring funnel"},
  "AI Job Agent":{pin:"AI Job Agent",repo:"AI_Job_Agent",demo:"https://frontend-two-sigma-88.vercel.app/",figure:"Agent network"}
};
const projects=studies.filter(s=>s.group==="Projects").map(s=>({...s,...projectLinks[s.name]}));
const kaggle=studies.filter(s=>s.group==="Kaggle");
const hub="Kaggle Hub";

function KaggleHub({items}:{items:typeof studies}){
  const [selected,select]=useState("");
  const item=items.find(s=>s.name===selected)??items[0];
  return <div className="kaggle-hub">
    <p className="note">What I learned studying machine learning and data science. <a href="https://www.kaggle.com/rishavendrasharma">Kaggle profile <ArrowUpRight size={15}/></a></p>
    <div className="hub-reader">
      <div className="hub-list" role="group" aria-label="Kaggle studies">
        {items.map(s=><button key={s.name} aria-pressed={s===item} onClick={()=>select(s.name)}>{s.name}</button>)}
      </div>
      <div aria-live="polite">
        <small>{item.field}</small>
        <h3>{item.name}</h3>
        <p className="text-white">{item.question}</p>
        <p>{item.approach}</p>
        {item.name==="Name That LLM" && <figure>
          <figcaption className="text-sm">Development CV · balanced accuracy across 18 models</figcaption>
          {(["Ridge","Logistic + Ridge","CPU + neural"] as const).map((label,i)=>{
            const value=[35.78,40.30,42.45][i];
            return <div key={label} className="grid grid-cols-[8rem_1fr_4rem] items-center text-sm my-3">
              {label}<div className="bg-white/10"><div className="bg-teal-200 h-2" style={{width:value+"%"}} /></div>
              <span className="text-right">{value.toFixed(2)}%</span>
            </div>
          })}
        </figure>}
        <p>{item.lesson}</p>
      </div>
    </div>
  </div>;
}

function Contacts({openRecruiter}:{openRecruiter?:()=>void}){
  return <div className="contact-links">
    {openRecruiter
      ? <button aria-haspopup="dialog" onClick={openRecruiter}>Recruiter Mode <FileText size={16}/></button>
      : <span className="contact-email">{email}</span>}
    <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <ArrowUpRight size={16}/></a>
    <a href={github} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16}/></a>
  </div>;
}
const groups=["All","Projects","Kaggle"];
export default function Home(){
  const recruiter=useRef<HTMLDialogElement>(null);
  const [view,setView]=useState(0);
  const [reset,setReset]=useState(0);
  const [paused,pause]=useState(false);
  const [focus,setFocus]=useState(-1);
  const [menu,setMenu]=useState(false);
  const [group,setGroup]=useState("All");
  const [query,setQuery]=useState("");
  const [scene,setScene]=useState(-1);
  const [chapter,setChapter]=useState("home");
  const gallery=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    function track(){
      const y=window.innerHeight*.46;
      const sections=document.querySelectorAll<HTMLElement>(".portfolio section");
      let active="home";
      sections.forEach(el=>{if(el.getBoundingClientRect().top<=y)active=el.id});
      setChapter(active);
      let next=-1;
      gallery.current?.querySelectorAll("article").forEach((el,i)=>{
        if(!i||el.getBoundingClientRect().top<=Math.max(y,window.innerWidth<=850?window.innerHeight*.29+100:0))next=Number(el.dataset.scene);
      });
      setScene(next);
    }
    const observer=new ResizeObserver(track);
    observer.observe(gallery.current!);
    window.addEventListener("scroll",track);
    track();
    return ()=>{observer.disconnect();window.removeEventListener("scroll",track)};
  },[group,query]);
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const sync=()=>pause(media.matches);
    sync();media.addEventListener("change",sync);
    return ()=>media.removeEventListener("change",sync);
  },[]);
  function browse(filter:string,name=""){
    setGroup("All");setQuery("");setMenu(false);setFocus(-1);
    requestAnimationFrame(()=>document.getElementById(name?"study-"+projects.findIndex(s=>s.name===name):filter==="Kaggle"?"kaggle-hub":"work")?.scrollIntoView({behavior:paused?"instant":"smooth"}));
  }
  const term=query.toLowerCase().trim();
  const matches=(s:typeof studies[number])=>Object.values(s).join(" ").toLowerCase().includes(term);
  const visible=group==="Kaggle"?[]:projects.filter(matches);
  const notes=group==="Projects"?[]:kaggle.filter(s=>hub.toLowerCase().includes(term)||matches(s));
  return <MotionConfig reducedMotion={paused?"always":"user"}><div className="portfolio" data-paused={paused}>
      <header data-chapter={chapter}>
        <a className="wordmark" onClick={()=>setMenu(false)} href="#home"><b>RS</b> Rishavendra<span>OS</span></a>
        <nav className={menu?"expanded":""}>
          <button onClick={()=>browse("All")} aria-current={chapter==="work"?"location":undefined}>Work</button>
          <button onClick={()=>browse("Kaggle")} aria-current={chapter==="kaggle-hub"?"location":undefined}>Kaggle Hub</button>
          <a onClick={()=>setMenu(false)} aria-current={chapter==="about"?"location":undefined} href="#about">About</a>
          <button className="recruiter-trigger" aria-haspopup="dialog" onClick={()=>{setMenu(false);recruiter.current?.showModal()}}>Recruiter Mode</button>
        </nav>
        <div className="actions">
          <button className="motion" title={paused?"Play motion":"Pause motion"} onClick={()=>pause(!paused)}>{paused?<Play size={17}/>:<Pause size={17}/>}</button>
          <button className="contact" popoverTarget="contacts" onClick={()=>setMenu(false)}>Contact <ArrowDown size={16}/></button>
          <div id="contacts" popover="auto"><Contacts/></div>
          <button className="menu" aria-label="Navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button>
        </div>
      </header>
      <dialog ref={recruiter} className="recruiter" aria-labelledby="recruiter-name"
        onClick={event=>{if(event.target===event.currentTarget)recruiter.current?.close()}}>
        <div className="recruiter-content">
          <button className="close-recruiter" aria-label="Close recruiter mode" onClick={()=>recruiter.current?.close()}><X size={21}/></button>
          <p className="kicker">Recruiter mode</p>
          <h2 id="recruiter-name">Rishavendra <em>Sharma</em></h2>
          <Contacts/>
          <div className="recruiter-grid">
            <div>
              <h3>Profile</h3>
              <p>Full-stack developer and AI engineer building career tools, semantic search systems and computer vision applications.</p>
              <p>B.Tech in Computer Science and Design, Indrashil University, 2022–2026.</p>
              <div className="resume-actions">
                <a href={resume} target="_blank" rel="noopener noreferrer"><FileText size={17}/>View resume</a>
                <a href={resume} download="Rishavendra-Sharma-Application.pdf"><Download size={17}/>Download resume</a>
              </div>
            </div>
            <div>
              <h3>Skills in practice</h3>
              <h4>Full-stack development</h4>
              <p>Built resume analysis and interview practice workflows with Next.js, FastAPI and PostgreSQL.</p>
              <h4>AI and automation</h4>
              <p>Ranked job matches using MiniLM embeddings and tested browser workflows with Playwright.</p>
              <h4>Computer vision</h4>
              <p>Combined CNN predictions with OpenCV contours to measure roads in drone imagery.</p>
            </div>
            <div>
              <h3>Projects</h3>
              {projects.map(item=><a className="recruiter-project" key={item.name} href={item.demo??github+"/"+item.repo} target="_blank" rel="noopener noreferrer">
                <span>{item.name}<small>{item.field} / {item.demo?"Live app":"GitHub"}</small></span><ArrowUpRight size={17}/>
              </a>)}
            </div>
          </div>
        </div>
      </dialog>
    <section id="home" className="opening">
      {!paused && <ReactiveGrid/>}
      <div className="composition">
        <motion.div className="intro" initial={{opacity:0,y:15}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
          <p className="kicker">AI & full-stack developer</p>
          <h1>Rishavendra<br/><em>Sharma</em></h1>
        </motion.div>
        <div className="model">
          <Brain paused={paused} focus={focus} view={view} reset={reset}/>
          {projects.map((s,i)=><button key={s.name} className={"pin pin"+i}
            onFocus={()=>setFocus(i)} onBlur={()=>setFocus(-1)} onPointerEnter={()=>setFocus(i)} onPointerLeave={()=>setFocus(-1)}
            onClick={e=>{e.currentTarget.blur();browse("Projects",s.name)}}><span>{s.pin} <ArrowUpRight size={13}/></span></button>)}
        </div>
        <div className="statement">
          <p className="summary">I build AI products and study how machines see, learn, and make decisions.</p>
          <button onClick={()=>browse("All")}>Explore work <ArrowDown size={17}/></button>
        </div>
      </div>
      <div className="base">
        <span>Fig. 0{focus+2} / {projects[focus]?.figure??"Neural atlas"}</span>
        <div className="views" role="group" aria-label="Brain rendering">
          {["Particles","Fibers","Pulse"].map((label,i)=><button key={label} aria-pressed={view===i} onClick={()=>setView(i)}>{label}</button>)}
          <button title="Reset brain" onClick={()=>{setReset(n=>n+1);setView(0)}}><RotateCcw size={15}/></button>
        </div>
        <a href="#work">Index <ArrowDown size={16}/></a>
      </div>
    </section>
    <section id="work" className="exhibition">
      <div className="directory">
        <p className="kicker">02 / Project archive</p>
        <h2>Selected <em>work</em></h2>
        <div className="filters">
          <div>{groups.map(g=><button key={g} aria-pressed={g===group} onClick={()=>{setGroup(g);setQuery("")}}>{g}</button>)}</div>
          <label><Search size={17}/><input type="search" aria-label="Search work" placeholder="Search work" value={query} onChange={e=>setQuery(e.target.value)}/></label>
        </div>
        {!visible.length&&!notes.length&&<button className="note" onClick={()=>browse("All")}>No matches. Reset filters</button>}
      </div>
      <div ref={gallery} className="gallery">
        {!!visible.length&&<div className="stage">
          <Brain dark paused={paused} focus={scene} view={0} reset={reset}/>
          <div className="legend"><span>Fig. 0{scene+2} / {projects[scene]?.figure??"Neural atlas"}</span>
          <button title="Reset sculpture" onClick={()=>setReset(n=>n+1)}><RotateCcw size={16}/></button></div>
        </div>}
        <div className="studies">
          {visible.map(item=>{
            const id=projects.indexOf(item);
            return <article key={item.name} data-scene={id} id={"study-"+id}>
              <motion.div initial={paused?false:{opacity:.45,y:30}} whileInView={{opacity:1,y:0}} transition={{duration:paused?0:.55}} viewport={{amount:.1,once:true}}>
                <p className="kicker">0{id+1} / {item.field}</p>
                <h3>{item.name}</h3>
                <div className="project-links">
                  <a href={github+"/"+item.repo} target="_blank" rel="noopener noreferrer">GitHub <ArrowUpRight size={16}/></a>
                  {item.demo&&<a href={item.demo} target="_blank" rel="noopener noreferrer">Open live app <ArrowUpRight size={16}/></a>}
                </div>
                <h4>{item.question}</h4>
                <p>{item.approach}</p>
                <ProjectStudy name={item.name}/>
                <p>{item.lesson}</p>
              </motion.div>
            </article>
          })}
        </div>
      </div>
    </section>
    {!!notes.length&&<section id="kaggle-hub" className="index">
      <p className="kicker">03 / Field notes</p>
      <h2>Kaggle <em>Hub</em></h2>
      <KaggleHub items={notes}/>
    </section>}
    <section id="about" className="index">
      <Signature paused={paused}/>
      <div className="about-layout">
        <div className="portrait">
          <Image src="/rishavendra-daylight.png" alt="Rishavendra Sharma" fill sizes="(max-width:850px) 80vw, 40vw"/>
        </div>
        <div>
          <p className="kicker">04 / About</p>
          <h2>Rishavendra <em>Sharma</em></h2>
          <p className="aboutCopy">I’m an AI and full-stack developer. I’m building CareerForge.AI and studying how models behave on unfamiliar data through Kaggle experiments.</p>
          <Contacts openRecruiter={()=>recruiter.current?.showModal()}/>
        </div>
      </div>
      <div className="base"><a href="https://www.kaggle.com/rishavendrasharma">Kaggle <ArrowUpRight size={15}/></a><a href="#home">Back to top <ArrowUp size={16}/></a></div>
    </section>
  </div></MotionConfig>
}
