// Run only in the visitor's browser: no open server proxy, no stored credentials.
export async function browserHttp(url: string, method: string, headers?: Record<string,string>, body?: string) {
  const target=new URL(/^https?:\/\//i.test(url.trim()) ? url.trim() : "https://"+url.trim());
  if (!["http:","https:"].includes(target.protocol) || target.username || target.password)
    throw new Error("Enter an HTTP or HTTPS URL without embedded credentials.");
  if (location.protocol==="https:" && target.protocol==="http:" && target.hostname!=="localhost" && target.hostname!=="127.0.0.1")
    throw new Error("Use HTTPS. Secure browsers block most insecure HTTP requests.");
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try {
    const response=await fetch(target,{method,headers,body:method==="GET"||method==="HEAD"?undefined:body,
      credentials:"omit",mode:"cors",redirect:"error",signal:controller.signal,cache:"no-store"});
    const readableHeaders=Object.fromEntries(response.headers.entries());
    let text="";
    const reader=response.body?.getReader();
    if(reader && method!=="HEAD"){
      const decoder=new TextDecoder();
      let count=0;
      try {
        for(;;){
          const {done,value}=await reader.read();
          if(done)break;
          count+=value.byteLength;
          if(count>2*1024*1024) throw new Error("The response exceeds the 2 MB display limit.");
          text+=decoder.decode(value,{stream:true});
        }
        text+=decoder.decode();
      }finally{await reader.cancel().catch(()=>{});}
    }
    return {status:response.status,headers:readableHeaders,body:text};
  }catch(e){
    if(e instanceof TypeError) throw new Error("This API did not allow the browser request (CORS, network failure, or redirect). No server proxy is used.");
    if(e instanceof DOMException && e.name==="AbortError") throw new Error("The request timed out after 15 seconds.");
    throw e;
  }finally{clearTimeout(timeout);}
}
