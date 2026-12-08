export type VisitWindow = Window & {
  /** Sends a visit event. */
  __visit?: (kind: "view" | "ping", path: string) => void;
  /** The last page counted. */
  __visitPath?: string;
};

/**
 * Runs at the top of every page, before the app's code has downloaded, so that someone who
 * stays for only a second is still counted. Plain old JavaScript: it isn't compiled.
 * The visitor id is random and kept in this browser; a visit ends after 30 minutes without activity.
 */
const VISIT_SCRIPT = `(function(){
var w=window,d=document;
function id(){try{return crypto.randomUUID()}catch(e){return Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,12)}}
var mv=id(),ms=id();
w.__visit=function(k,p){
var v=mv,s=ms;
try{v=localStorage.getItem("64sq.vid")||mv;localStorage.setItem("64sq.vid",v)}catch(e){}
try{var a=(sessionStorage.getItem("64sq.sid")||"").split("|");s=a[0]&&Date.now()-a[1]<18e5?a[0]:id();sessionStorage.setItem("64sq.sid",s+"|"+Date.now())}catch(e){}
try{fetch("/api/visit",{method:"POST",keepalive:true,headers:{"content-type":"application/json"},body:JSON.stringify({v:v,s:s,k:k,p:p,w:w.innerWidth,r:k==="view"?d.referrer:""})}).catch(function(){})}catch(e){}
};
function first(){w.__visitPath=location.pathname;w.__visit("view",location.pathname)}
if(d.prerendering)d.addEventListener("prerenderingchange",first,{once:true});else first();
})()`;

/** The script as a data: URL, so it needs no download and can be async. */
export const VISIT_SCRIPT_URL = `data:text/javascript,${encodeURIComponent(VISIT_SCRIPT)}`;
