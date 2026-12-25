import {createHmac,timingSafeEqual} from 'node:crypto';
const env=process.env;
const reply=(status,data)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
const equal=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&timingSafeEqual(x,y)};
const sign=s=>createHmac('sha256',env.WEDDING_ADMIN_PASSWORD).update(s).digest('hex');
const token=()=>{const t=String(Date.now()+8*3600000);return t+'.'+sign(t)};
const valid=t=>{if(!t)return false;const [n,s]=t.split('.');return Number(n)>Date.now()&&equal(sign(n),s||'')};
export default async function(req){
 try{
 if(!env.WEDDING_ADMIN_PASSWORD||!env.GITHUB_TOKEN||!env.GITHUB_REPO)return reply(503,{error:'Configure Netlify environment variables first'});
 const action=new URL(req.url).searchParams.get('action');
 const auth=valid((req.headers.get('authorization')||'').replace(/^Bearer /,''));
 if(action==='status'&&req.method==='GET')return reply(200,{authenticated:auth});
 if(req.method!=='POST')return reply(405,{error:'Method not allowed'});
 const d=await req.json();
 if(action==='login'){if(!equal(d.password||'',env.WEDDING_ADMIN_PASSWORD))return reply(403,{error:'Wrong password'});return reply(200,{token:token()})}
 if(!auth)return reply(403,{error:'Please log in again'});
 if(action==='logout')return reply(200,{ok:true});
 if(action!=='save')return reply(400,{error:'Unknown action'});
 const c=d.config;if(!c||typeof c.groom!=='string'||typeof c.bride!=='string'||!Array.isArray(c.events))return reply(400,{error:'Invalid config'});
 const repo=env.GITHUB_REPO,branch=env.GITHUB_BRANCH||'main';
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo))return reply(400,{error:'Invalid repository'});
 const url=`https://api.github.com/repos/${repo}/contents/content.json`;
 const headers={Authorization:`Bearer ${env.GITHUB_TOKEN}`,Accept:'application/vnd.github+json','User-Agent':'wedding-control-panel','X-GitHub-Api-Version':'2022-11-28'};
 const old=await fetch(url+'?ref='+encodeURIComponent(branch),{headers,cache:'no-store'});
 if(!old.ok&&old.status!==404)return reply(502,{error:'GitHub read failed ('+old.status+')'});
 const sha=old.ok?(await old.json()).sha:undefined;
 const body={message:'Update wedding content from control panel',branch,content:Buffer.from(JSON.stringify(c,null,2)).toString('base64'),...(sha?{sha}:{})};
 const res=await fetch(url,{method:'PUT',headers,body:JSON.stringify(body)});
 if(!res.ok)return reply(502,{error:'GitHub save failed ('+res.status+'). Check token permissions or branch.'});
 return reply(200,{ok:true});
 }catch(e){return reply(500,{error:'Request failed. Check Netlify function logs.'})}
}
