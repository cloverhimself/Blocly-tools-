import { useEffect, useRef, useState } from "react";
import { Download, Link2, RefreshCw } from "lucide-react";
import { ToolLayout } from "../components/ToolLayout";

const api = "https://btools-downloader-backend.pxxl.pro";
const platforms = {
  Instagram: ["instagram.com"],
  TikTok: ["tiktok.com"],
  X: ["x.com","twitter.com"],
  Facebook: ["facebook.com","fb.watch"],
  Media: ["instagram.com","tiktok.com","x.com","twitter.com","facebook.com","fb.watch","linkedin.com","lnkd.in","snapchat.com","pinterest.com","vimeo.com","twitch.tv","discord.com","bilibili.com","rumble.com","kick.com"]
} as const;
export type MediaPlatform=keyof typeof platforms;
type Format={ format_id:string; label:string; ext:string; };
type Job={id:string;status:"queued"|"running"|"done"|"failed";progress?:number};
const validId=(id:unknown):id is string=>typeof id==="string" && /^[a-f0-9]{24}$/.test(id);
const validFormat=(id:unknown):id is string=>typeof id==="string" && /^[a-zA-Z0-9+_-]{1,64}$/.test(id);
function validatedLink(input:string, platform:MediaPlatform) {
  let url:URL;
  try {url=new URL(input.trim());} catch {throw new Error("Paste a complete public HTTPS link.");}
  if(url.protocol!=="https:" || url.username || url.password || url.port || !platforms[platform].some(host=>url.hostname===host || url.hostname.endsWith("."+host))) throw new Error("Choose a public link from "+(platform==="Media"?"one of the supported platforms":platform)+".");
  return url.href;
}
async function request(path:string,method:"GET"|"POST",signal:AbortSignal,body?:object){
  const res=await fetch(api+path,{method,signal,credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",
    ...(body?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
  if(!res.ok)throw new Error(res.status===503?"Downloads are temporarily unavailable.":res.status===429?"Too many requests. Wait a moment and try again.":"The service could not process this request.");
  return res.json();
}

export function MediaDownloaderTool({platform}:{platform:MediaPlatform}){
  const [availability,setAvailability]=useState<"checking"|"available"|"unavailable">("checking");
  const [input,setInput]=useState("");
  const [title,setTitle]=useState("");
  const [formats,setFormats]=useState<Format[]>([]);
  const [format,setFormat]=useState("");
  const [job,setJob]=useState<Job|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [rights,setRights]=useState(false);
  const [source,setSource]=useState("");
  const active=useRef<AbortController|null>(null);
  const polling=useRef<AbortController|null>(null);
  const health=useRef<AbortController|null>(null);

  async function check(){
    health.current?.abort();
    const c=new AbortController();health.current=c;
    setAvailability("checking");
    const timer=setTimeout(()=>c.abort(),8000);
    try{
      const result=await request("/health","GET",c.signal);
      if(health.current===c)setAvailability(result?.status==="ok"&&result.mediaEnabled===true?"available":"unavailable");
    }catch{if(health.current===c)setAvailability("unavailable");}
    finally{clearTimeout(timer);}
  }
  useEffect(()=>{
    void check();
    return ()=>{ const h=health.current; health.current=null;h?.abort();active.current?.abort();polling.current?.abort(); };
  },[]);

  async function lookup(){
    if(availability!=="available"||!rights||active.current)return;
    setError("");setFormats([]);setJob(null);setTitle("");setFormat("");setSource("");
    let url:string;
    try{url=validatedLink(input,platform);}catch(e){setError((e as Error).message);return;}
    const c=new AbortController();active.current=c;setBusy(true);
    const timer=setTimeout(()=>c.abort(),45000);
    try{
      const data=await request("/api/info","POST",c.signal,{url});
      const list=(Array.isArray(data.formats)?data.formats:[]).filter((f:any)=>validFormat(f?.format_id)&&typeof f.label==="string"&&typeof f.ext==="string").slice(0,60) as Format[];
      if(!list.length)throw new Error("No downloadable formats were found for this public link.");
      setSource(url);setTitle(typeof data.title==="string"?data.title.slice(0,180):"Media");setFormats(list);setFormat(list[0].format_id);
    }catch(e){setError(e instanceof Error?e.message:"Could not look up the link.");}
    finally{clearTimeout(timer);if(active.current===c){active.current=null;setBusy(false);}}
  }
  async function start(){
    if(availability!=="available"||!rights||!source||!formats.some(f=>f.format_id===format)||active.current||job)return;
    setBusy(true);setError("");
    const c=new AbortController();active.current=c;
    const timer=setTimeout(()=>c.abort(),30000);
    try{
      const data=await request("/api/download","POST",c.signal,{url:source,format,title});
      if(!validId(data?.id))throw new Error("The service did not return a valid download job.");
      setJob(data);
    }catch(e){setError(e instanceof Error?e.message:"Could not start the download.");}
    finally{clearTimeout(timer);if(active.current===c){active.current=null;setBusy(false);}}
  }
  useEffect(()=>{
    if(!job||!validId(job.id)||!["queued","running"].includes(job.status)) return;
    const id=job.id;
    const c=new AbortController();polling.current=c;
    const deadline=Date.now()+10*60*1000;
    let timer:ReturnType<typeof setTimeout>;
    async function poll(){
      if(c.signal.aborted)return;
      if(Date.now()>=deadline){setError("The download is taking longer than expected. Check later or cancel it.");return;}
      try{
        const data=await request("/api/download/status?id="+id,"GET",c.signal);
        if(data.id!==id||!["queued","running","done","failed"].includes(data.status))throw new Error("Invalid download state.");
        setJob(data);
        if(data.status==="failed")setError("Download failed. The media might be unavailable or restricted.");
        else if(data.status==="running"||data.status==="queued")timer=setTimeout(poll,1500);
      }catch(e){if(!c.signal.aborted)setError(e instanceof Error?e.message:"Could not refresh status.");}
    }
    timer=setTimeout(poll,500);
    return ()=>{clearTimeout(timer);c.abort();};
  },[job?.id,job?.status]);
  async function cancel(){
    if(!job||!validId(job.id))return;
    const c=new AbortController();setBusy(true);
    try{await request("/api/download/cancel?id="+job.id,"POST",c.signal);polling.current?.abort();setJob(null);}
    catch{setError("Could not confirm cancellation. Please check the status again.");}
    finally{setBusy(false);}
  }

  const name=platform==="Media"?"Media Downloader":platform+" Downloader";
  const ready=availability==="available";
  return <ToolLayout title={name} category="Downloaders" description="Save public media you own or have permission to download. Private, restricted and sign-in-only content is not supported.">
    <section className="max-w-3xl mx-auto space-y-5">
      <div role="status" className="rounded-xl border border-[#C8DBF4] bg-[#EFF6FF] p-4 text-sm text-[#24364B]">
        <p className="font-semibold">{ready?"Downloader available":availability==="checking"?"Checking downloader availability…":"Not available yet"}</p>
        <p className="mt-1">{ready?(platform==="Media"?"Paste a public media link from Instagram, TikTok, X, Facebook, or another supported site to view available formats.":"Paste a supported public link to view available file formats."):"The backend is hosted, but downloading is temporarily disabled while its security and network isolation are being verified."}</p>
        <button type="button" onClick={check} disabled={availability==="checking"||busy} className="mt-3 inline-flex items-center gap-2 text-[#1555B3] font-semibold disabled:opacity-50"><RefreshCw size={15}/> Check availability</button>
      </div>
      <div className="rounded-2xl border border-[#D6E2F1] bg-white p-5 grid gap-4">
        <label className="text-sm font-semibold">Public media link
          <input type="url" placeholder="https://…" value={input} disabled={!ready||busy||!!job} onChange={e=>{setInput(e.target.value);setFormats([]);setSource("");setTitle("");}} className="mt-2 w-full rounded-xl border border-[#A9BFD9] px-4 py-3 disabled:opacity-50"/>
        </label>
        <label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={rights} disabled={!ready||busy||!!job} onChange={e=>setRights(e.target.checked)} className="mt-1"/> I have permission to download this content.</label>
        <button type="button" onClick={lookup} disabled={!ready||!rights||!input.trim()||busy||!!job} className="rounded-xl bg-[#1555B3] text-white font-semibold py-3 flex items-center justify-center gap-2 disabled:opacity-50"><Link2 size={18}/>{busy&&!formats.length?"Checking link…":"Find formats"}</button>
        {!!formats.length&&ready&&<div className="grid gap-3"><p className="font-semibold break-words">{title}</p><label className="text-sm font-semibold">Available formats<select className="mt-1 w-full border rounded-lg p-3" value={format} onChange={e=>setFormat(e.target.value)} disabled={busy||!!job}>{formats.map(f=><option key={f.format_id} value={f.format_id}>{f.label} ({f.ext})</option>)}</select></label><button type="button" disabled={busy||!!job||!rights} onClick={start} className="rounded-xl bg-[#111111] text-white font-semibold p-3 disabled:opacity-50">{busy?"Starting…":"Prepare download"}</button></div>}
        {job&&<div className="border rounded-xl p-4 text-sm" role="status">
          {job.status==="done"?<a href={api+"/download/file?id="+job.id} referrerPolicy="no-referrer" className="flex items-center gap-2 font-semibold text-[#1555B3]"><Download size={18}/> Download file</a>:<p>{job.status==="failed"?"Failed":job.status==="queued"?"Waiting for worker…":"Preparing file…"}</p>}
          {["queued","running"].includes(job.status)&&<button type="button" disabled={busy} onClick={cancel} className="mt-2 underline">Cancel</button>}
          {["done","failed"].includes(job.status)&&<button type="button" onClick={()=>{setJob(null);setError("");}} className="mt-2 underline">Start another download</button>}
        </div>}
        {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      </div>
    </section>
  </ToolLayout>;
}
