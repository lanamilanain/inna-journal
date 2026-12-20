// One independent clock per random installation ID. No journal content.
const origin='https://lanamilanain.github.io'
const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'}
const reply=(data,status=200)=>Response.json(data,{status,headers})
const enc=x=>btoa(String.fromCharCode(...new Uint8Array(x))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const utf=s=>new TextEncoder().encode(s)
export default {
 async fetch(req,env){
  if(req.headers.get('Origin')!==origin)return reply({},403)
  if(req.method==='OPTIONS')return reply({})
  if(req.method!=='POST'||+req.headers.get('content-length')>64000)return reply({},400)
  try{
   const x=await req.json()
   if(!/^[a-f0-9-]{36}$/.test(x.id))return reply({},400)
   return await env.CLOCK.get(env.CLOCK.idFromName(x.id)).fetch('https://clock/',{method:'POST',body:JSON.stringify(x)})
  }catch{return reply({},400)}
 }
}
export class JournalClock{
 constructor(ctx){this.db=ctx.storage;this.ctx=ctx}
 async fetch(req){
  const x=await req.json()
  return this.ctx.blockConcurrencyWhile(async()=>{
   if(x.op==='stop'){await this.clear();return reply({ok:true})}
   let pair=await this.db.get('keys')
   if(x.op==='key'){
    if(!pair){
     const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify'])
     pair={pub:enc(await crypto.subtle.exportKey('raw',k.publicKey)),priv:await crypto.subtle.exportKey('jwk',k.privateKey)}
     await this.db.put('keys',pair)
     await this.db.setAlarm(Date.now()+900000)
    }
    return reply({key:pair.pub})
   }
   if(!pair)return reply({},410)
   if(x.op==='test'){
    const plan=await this.db.get('plan')
    if(!plan)return reply({},404)
    return reply({ok:await this.send(pair,plan.endpoint).then(r=>r.ok).catch(()=>false)})
   }
   if(x.op!=='set'||typeof x.endpoint!=='string'||x.endpoint.length>4096||!/^https:\/\/(?:([a-z0-9-]+\.)*push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com)\//.test(x.endpoint))return reply({},400)
   const now=Date.now()
   if(!Array.isArray(x.times)||x.times.length>4000||!x.times.every(t=>Number.isSafeInteger(t)&&t%60000===0&&t<now+92*86400000))return reply({},400)
   const times=[...new Set(x.times.filter(t=>t>now))].sort((a,b)=>a-b)
   if(times.some((t,n)=>n>=60&&t-times[n-60]<86400000))return reply({},400)
   await this.db.put('plan',{endpoint:x.endpoint,times})
   await this.db.setAlarm(times[0]||now+86400000)
   return reply({ok:true})
  })
 }
 async clear(){await this.db.deleteAlarm();await this.db.deleteAll()}
 async send(pair,endpoint){
  // Empty Web Push message. Notification text is local to the service worker.
  const key=await crypto.subtle.importKey('jwk',pair.priv,{name:'ECDSA',namedCurve:'P-256'},false,['sign'])
  const claims={aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+3600,sub:origin+'/inna-journal/'}
  const input=enc(utf(JSON.stringify({typ:'JWT',alg:'ES256'})))+'.'+enc(utf(JSON.stringify(claims)))
  const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,utf(input))
  return fetch(endpoint,{method:'POST',redirect:'manual',headers:{TTL:'300',Urgency:'normal',Authorization:'vapid t='+input+'.'+enc(sig)+', k='+pair.pub},body:new Uint8Array(0),signal:AbortSignal.timeout(9000)})
 }
 async alarm(){
  return this.ctx.blockConcurrencyWhile(async()=>{
   const plan=await this.db.get('plan'),keys=await this.db.get('keys'),now=Date.now()
   if(!plan?.times.length||!keys)return this.clear()
   const due=plan.times.filter(t=>t<=now)
   if(due.length&&now-due.at(-1)<300000){
    const res=await this.send(keys,plan.endpoint).catch(()=>null)
    if([404,410].includes(res?.status))return this.clear()
    if(!res?.ok&&now-due.at(-1)<210000)return this.db.setAlarm(Math.min(now+60000,plan.times.find(t=>t>now)||Infinity))
   }
   plan.times=plan.times.filter(t=>t>now)
   await this.db.put('plan',plan)
   await this.db.setAlarm(plan.times[0]||now+86400000)
  })
 }
}
