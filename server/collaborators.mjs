import {createHmac} from 'node:crypto';
import {services} from '../src/services.js';
import {collaboratorMessage} from '../src/professional.js';
import {warrantyMessage,warrantyFieldNames} from '../src/warranty.js';

const MAX_BODY = 12 * 1024;
const emailPattern = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.[A-Za-z]{2,63}$/;
const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const specialties = new Set(['Arquitectura','Servicios técnicos',...services.map(s=>s.name),'Otra especialidad']);
export class FormError extends Error { constructor(status,message) {super(message);this.status=status;} }
const reject = (status,message) => {throw new FormError(status,message);};

export function configuration(env) {
  if (env.TEST_COLLABORATORS_ENABLED !== 'true') return null;
  const required = ['TEST_FORM_ORIGIN','GMAIL_CLIENT_ID','GMAIL_CLIENT_SECRET','GMAIL_REFRESH_TOKEN','GMAIL_SENDER','GMAIL_RECIPIENT','TURNSTILE_SITE_KEY','TURNSTILE_SECRET_KEY','UPSTASH_REDIS_REST_URL','UPSTASH_REDIS_REST_TOKEN','FORM_HASH_SECRET'];
  if (required.some(key=>!env[key]?.trim())) return null;
  try {
    const origin = new URL(env.TEST_FORM_ORIGIN);
    const redis = new URL(env.UPSTASH_REDIS_REST_URL);
    if (origin.origin !== env.TEST_FORM_ORIGIN || origin.username || origin.password || (origin.protocol !== 'https:' && !(origin.protocol === 'http:' && ['localhost','127.0.0.1'].includes(origin.hostname)))) return null;
    if (redis.protocol !== 'https:' || redis.username || redis.password || redis.pathname !== '/' || redis.search || redis.hash) return null;
    if ([env.GMAIL_SENDER,env.GMAIL_RECIPIENT].some(value=>!emailPattern.test(value)||/[\r\n]/.test(value)) || env.FORM_HASH_SECRET.length < 32) return null;
    return {origin:origin.origin,hostname:origin.hostname,env};
  } catch {return null;}
}

export function validateSubmission(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) reject(400,'Formulario inválido.');
  if (Object.keys(value).some(key=>!['name','phone','email','zone','experience','description','portfolio','specialties','submissionId','token','website'].includes(key))) reject(400,'Formulario inválido.');
  if (value.website) reject(400,'No se pudo validar el formulario.');
  const fields = {};
  for (const [key,max] of Object.entries({name:80,phone:30,email:120,zone:120,experience:160,description:700,portfolio:350})) {
    const text = value[key] ?? '';
    if (typeof text !== 'string' || text.length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text) || (key !== 'description' && /[\r\n]/.test(text))) reject(400,'Revise los campos del formulario.');
    fields[key] = text.trim();
    if (!fields[key] && key !== 'portfolio') reject(400,'Complete los campos obligatorios.');
  }
  if (!emailPattern.test(fields.email) || !/^[+\d() .-]{6,30}$/.test(fields.phone) || fields.phone.replace(/\D/g,'').length<6) reject(400,'Revise el correo electrónico y el teléfono.');
  if (fields.portfolio) {try {const url=new URL(fields.portfolio);if (!['https:','http:'].includes(url.protocol) || url.username || url.password) throw Error();} catch {reject(400,'El enlace a trabajos debe comenzar con https:// o http://.');}}
  if (!Array.isArray(value.specialties) || !value.specialties.length || value.specialties.length > specialties.size || value.specialties.some(s=>!specialties.has(s))) reject(400,'Seleccione al menos una especialidad válida.');
  if (!uuidPattern.test(value.submissionId || '') || typeof value.token !== 'string' || !value.token || value.token.length>2048) reject(400,'Complete la verificación de seguridad.');
  return {fields,specialties:[...new Set(value.specialties)].sort(),submissionId:value.submissionId,token:value.token};
}

export function validateWarrantySubmission(value) {
  if (!value || typeof value!=='object' || Array.isArray(value)) reject(400,'Formulario inválido.');
  if(Object.keys(value).some(key=>![...warrantyFieldNames,'submissionId','token'].includes(key))) reject(400,'Formulario inválido.');
  if(value.website) reject(400,'No se pudo validar el formulario.');
  const fields={};
  for(const [key,max] of Object.entries({name:80,phone:30,email:120,reference:120,address:200,description:1500})) {
    const text=value[key];
    if(typeof text!=='string' || !text.trim() || text.length>max || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text) || (key!=='description' && /[\r\n]/.test(text))) reject(400,'Revise los campos del formulario.');
    fields[key]=text.trim();
  }
  if(!emailPattern.test(fields.email) || !/^[+\d() .-]{6,30}$/.test(fields.phone) || fields.phone.replace(/\D/g,'').length<6) reject(400,'Revise el correo electrónico y el teléfono.');
  if(!uuidPattern.test(value.submissionId||'') || typeof value.token!=='string' || !value.token || value.token.length>2048) reject(400,'Complete la verificación de seguridad.');
  return {fields,submissionId:value.submissionId,token:value.token};
}

async function bodyOf(req) {
  if (!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')) reject(415,'Formato de solicitud no admitido.');
  if (Number(req.headers['content-length']||0)>MAX_BODY) reject(413,'El formulario es demasiado extenso.');
  if (req.body !== undefined) {
    const text = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(text)>MAX_BODY) reject(413,'El formulario es demasiado extenso.');
    try {return JSON.parse(text);} catch {reject(400,'Formulario inválido.');}
  }
  let bytes=0;const chunks=[];
  for await (const chunk of req) {bytes+=Buffer.byteLength(chunk);if(bytes>MAX_BODY) reject(413,'El formulario es demasiado extenso.');chunks.push(Buffer.from(chunk));}
  try {return JSON.parse(Buffer.concat(chunks).toString('utf8'));} catch {reject(400,'Formulario inválido.');}
}

const rateScript = `local a=redis.call('INCR',KEYS[1]); if a==1 then redis.call('EXPIRE',KEYS[1],3600) end; local b=redis.call('INCR',KEYS[2]); if b==1 then redis.call('EXPIRE',KEYS[2],86400) end; if a>5 or b>50 then return 0 end; return 1`;
export function makeHandler({env=process.env,fetcher=fetch,now=()=>Date.now(),logger=console,testMode=false,form='collaborators'}={}) {
  if(!['collaborators','warranty'].includes(form))throw Error('Unknown form');
  const warranty=form==='warranty';
  async function request(url,options) {
    const response=await fetcher(url,{...options,redirect:'error',signal:AbortSignal.timeout(7000)});
    if(!response.ok) throw Error('upstream');
    return response.json();
  }
  return async function handler(req,res) {
    res.setHeader('Cache-Control','no-store');res.setHeader('X-Robots-Tag','noindex, nofollow');res.setHeader('X-Content-Type-Options','nosniff');
    const answer=(status,data)=>res.status(status).json(data);
    if (!['GET','POST'].includes(req.method)) {res.setHeader('Allow','GET, POST');return answer(405,{error:'Método no permitido.'});}
    const config=configuration(env);
    const namespace=testMode?'test':'prod';
    const formPath=(testMode?'/test':'')+(warranty?'/garantias':'/colaboradores');
    if(req.method==='GET') return answer(200,config?{enabled:true,siteKey:env.TURNSTILE_SITE_KEY}:{enabled:false});
    if(!config) return answer(503,{error:'El envío por correo todavía no está habilitado.'});
    let referrer;try {referrer=new URL(req.headers.referer||'');} catch {}
    if(req.headers.origin!==config.origin || referrer?.origin!==config.origin || ![formPath,formPath+'/',formPath+'.html'].includes(referrer?.pathname)) return answer(403,{error:'Origen no permitido.'});
    const hash=value=>createHmac('sha256',env.FORM_HASH_SECRET).update(value).digest('hex');
    const redis=async command=>{const result=await request(env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(command)});if(result.error)throw Error('redis');return result.result;};
    let lockedKey, fingerprint, stage='validation';
    try {
      const data=(warranty?validateWarrantySubmission:validateSubmission)(await bodyOf(req));
      fingerprint=hash(JSON.stringify([data.fields,data.specialties]));
      const key=namespace+':'+form+':submission:'+hash(data.submissionId);
      const ip=(String(req.headers['x-forwarded-for']||req.socket?.remoteAddress||'unknown')).split(',')[0].trim();
      if(await redis(['EVAL',rateScript,'2',namespace+':collaborators:ip:'+hash(ip),namespace+':collaborators:daily'])!==1) {res.setHeader('Retry-After','3600');return answer(429,{error:'Se alcanzó el límite de solicitudes. Inténtelo más tarde.'});}
      const previous=await redis(['GET',key]);
      if(previous) {const saved=JSON.parse(previous);if(saved.fingerprint!==fingerprint)reject(409,'La solicitud cambió. Recargue la página antes de volver a enviar.');if(saved.state==='sent')return answer(200,{ok:true});reject(409,'El envío está en proceso o no pudo confirmarse. No lo repita de inmediato; consulte con EDILNOVA antes de volver a enviarlo.');}
      stage='challenge';
      const verification=await request('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET_KEY,response:data.token})});
      if(!verification.success || verification.hostname!==config.hostname || verification.action!==((warranty?'warranty':'collaborator')+(testMode?'_test':'_prod')) || verification.cdata!==data.submissionId) reject(400,'No se pudo validar la verificación de seguridad. Vuelva a completarla.');
      if(await redis(['SET',namespace+':collaborators:token:'+hash(data.token),'used','NX','EX','600'])!=='OK') reject(409,'La verificación ya fue utilizada. Vuelva a completarla.');
      if(await redis(['SET',key,JSON.stringify({state:'processing',fingerprint}),'NX','EX','86400'])!=='OK') reject(409,'Esta solicitud ya está en proceso.');
      lockedKey=key;stage='oauth';
      const oauth=await request('https://oauth2.googleapis.com/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:env.GMAIL_CLIENT_ID,client_secret:env.GMAIL_CLIENT_SECRET,refresh_token:env.GMAIL_REFRESH_TOKEN,grant_type:'refresh_token'}).toString()});
      if(typeof oauth.access_token!=='string' || !oauth.access_token) throw Error('oauth');
      const encodedBody=Buffer.from(warranty?warrantyMessage(data.fields):collaboratorMessage(data.fields,data.specialties),'utf8').toString('base64').match(/.{1,76}/g).join('\r\n');
      const mime=[`From: EDILNOVA <${env.GMAIL_SENDER}>`,`To: ${env.GMAIL_RECIPIENT}`,`Reply-To: ${data.fields.email}`,'Subject: ['+(testMode?'EDILNOVA / TEST':'EDILNOVA')+'] '+(warranty?'Solicitud de garantia':'Presentacion de servicios'),`Message-ID: <${hash(warranty?'warranty:'+data.submissionId:data.submissionId)}@edilnova.uy>`,`Date: ${new Date(now()).toUTCString()}`,'MIME-Version: 1.0','Content-Type: text/plain; charset=UTF-8','Content-Transfer-Encoding: base64','',encodedBody].join('\r\n');
      stage='gmail';
      const sent=await request('https://gmail.googleapis.com/gmail/v1/users/me/messages/send',{method:'POST',headers:{Authorization:'Bearer '+oauth.access_token,'Content-Type':'application/json'},body:JSON.stringify({raw:Buffer.from(mime).toString('base64url')})});
      if(!sent.id)throw Error('gmail');
      stage='receipt';
      await redis(['SET',key,JSON.stringify({state:'sent',fingerprint}),'EX','86400']);
      return answer(200,{ok:true});
    } catch(error) {
      if(error instanceof FormError)return answer(error.status,{error:error.message});
      // No bodies, email addresses, tokens, provider errors or request headers in logs.
      logger.error(form+'_mail_failed',{stage,environment:namespace});
      if(lockedKey) {
        // Preserve the lock when delivery is uncertain; never blindly resend a message.
        try{await redis(['SET',lockedKey,JSON.stringify({state:'unknown',fingerprint}),'EX','86400']);}catch{}
      }
      return answer(502,{error:lockedKey?'No se pudo confirmar el envío. No lo repita de inmediato; consulte con EDILNOVA antes de volver a enviarlo.':'El servicio no está disponible en este momento. Sus datos permanecen en el formulario.'});
    }
  };
}
