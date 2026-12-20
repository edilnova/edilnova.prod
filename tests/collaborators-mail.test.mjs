import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeHandler,validateSubmission,validateWarrantySubmission,configuration} from '../server/collaborators.mjs';
import {collaboratorFields} from '../src/professional.js';
import {warrantyFields} from '../src/warranty.js';

const id='e4139582-f083-4a15-b92c-b848ef579ba7';
const payload=()=>({name:'Empresa de prueba',phone:'099123456',email:'perfil@example.com',zone:'Montevideo',experience:'Cinco años',description:'Servicios de mantenimiento.',portfolio:'https://example.com/trabajos',specialties:['Electricidad','Sanitaria'],submissionId:id,token:'challenge-token',website:''});
const warrantyPayload=()=>({name:'Cliente de prueba',phone:'099123456',email:'cliente@example.com',reference:'COT-2027-001',address:'Dirección de prueba',description:'El inconveniente reapareció después de la reparación.\nSe solicita revisión.',website:'',submissionId:id,token:'challenge-token'});
const environment=()=>({TEST_COLLABORATORS_ENABLED:'true',TEST_FORM_ORIGIN:'https://edilnova.uy',GMAIL_CLIENT_ID:'client-id',GMAIL_CLIENT_SECRET:'secret-client-private',GMAIL_REFRESH_TOKEN:'refresh-private',GMAIL_SENDER:'sender@gmail.com',GMAIL_RECIPIENT:'recipient@gmail.com',TURNSTILE_SITE_KEY:'public-site-key',TURNSTILE_SECRET_KEY:'challenge-private',UPSTASH_REDIS_REST_URL:'https://redis.example.com',UPSTASH_REDIS_REST_TOKEN:'redis-private',FORM_HASH_SECRET:'random-secret-for-test-12345678901234567890'});
function fixture(options={}) {
  const env={...environment(),...options.env},store=new Map(),calls=[],logs=[];
  const fetcher=async(url,init)=>{
    calls.push({url,init});
    let data;
    if(url===env.UPSTASH_REDIS_REST_URL) {
      if(options.redisDown)throw Error('provider response with private info');
      const [op,key,value,...args]=JSON.parse(init.body);let result;
      if(op==='EVAL')result=options.rateLimited?0:1;
      else if(op==='GET')result=store.get(key)||null;
      else if(op==='SET'){result=args.includes('NX')&&store.has(key)?null:'OK';if(result)store.set(key,value);}
      data={result};
    } else if(url.includes('siteverify'))data={success:!options.badChallenge,hostname:options.hostname||'edilnova.uy',action:options.action||((options.form==='warranty'?'warranty':'collaborator')+(options.testMode?'_test':'_prod')),cdata:id};
    else if(url.includes('oauth2')){if(options.oauthDown)throw Error('refresh-private');data={access_token:'access-private'};}
    else {if(options.gmailDown)throw Error('delivery not confirmed');data={id:'message-accepted'};}
    return new Response(JSON.stringify(data),{status:200});
  };
  const handler=makeHandler({env,fetcher,testMode:options.testMode||false,form:options.form||'collaborators',logger:{error:(...args)=>logs.push(args)}});
  async function invoke({method='POST',body=options.form==='warranty'?warrantyPayload():payload(),headers={}}={}){
    const req={method,body,headers:{origin:'https://edilnova.uy',referer:'https://edilnova.uy'+(options.form==='warranty'?'/garantias':'/colaboradores'),'content-type':'application/json','x-forwarded-for':'192.0.2.1',...headers}};
    const res={headers:{},setHeader(k,v){this.headers[k]=v;},status(status){this.code=status;return this;},json(data){this.data=data;return this;}};
    await handler(req,res);return res;
  }
  return {env,store,calls,logs,invoke};
}

test('el formulario excluye campos inyectados por Turnstile sin relajar la validación del servidor',async()=>{
  const data=new FormData();
  for(const [key,value] of Object.entries(payload()))if(typeof value==='string')data.set(key,value);
  data.set('cf-turnstile-response','hidden-challenge-token');
  data.set('unexpected','extra');
  const fields=collaboratorFields(data);
  assert.equal('cf-turnstile-response' in fields,false);
  assert.equal('unexpected' in fields,false);
  const result=await fixture().invoke({body:{...fields,specialties:payload().specialties,submissionId:id,token:'challenge-token'}});
  assert.equal(result.code,200);
  assert.throws(()=>validateSubmission({...payload(),'cf-turnstile-response':'hidden-challenge-token'}));
});

test('cerrado por defecto y configuración pública sin secretos',async()=>{
  const disabled=fixture({env:{TEST_COLLABORATORS_ENABLED:'false'}});assert.equal((await disabled.invoke()).code,503);assert.deepEqual((await disabled.invoke({method:'GET'})).data,{enabled:false});assert.equal(disabled.calls.length,0);
  const f=fixture();assert.deepEqual((await f.invoke({method:'GET'})).data,{enabled:true,siteKey:'public-site-key'});
  assert.equal(configuration({...environment(),GMAIL_REFRESH_TOKEN:''}),null);assert.equal(configuration({...environment(),UPSTASH_REDIS_REST_URL:'http://redis.example.com'}),null);
});
test('rechaza otros orígenes, páginas públicas, métodos y formatos antes de contactar proveedores',async()=>{
  for(const input of [{headers:{origin:'https://other.example'}},{headers:{referer:'https://edilnova.uy/'}},{headers:{referer:'https://edilnova.uy/test/empresas'}},{method:'OPTIONS'},{headers:{'content-type':'text/plain'}},{headers:{'content-length':'13000'}}]){const f=fixture();assert.ok((await f.invoke(input)).code>=400);assert.equal(f.calls.length,0);}
});
test('valida todos los datos, inyección de encabezados, campos inesperados y enlaces peligrosos',()=>{
  for(const patch of [{name:''},{name:' '},{email:'perfil@example.com\r\nBcc: spam@example.com'},{description:'a'.repeat(701)},{specialties:[]},{specialties:['inventada']},{portfolio:'javascript:alert(1)'},{portfolio:'https://user:password@example.com'},{to:'other@example.com'},{website:'bot'},{submissionId:'not-a-uuid'},{phone:'abcdef'}])assert.throws(()=>validateSubmission({...payload(),...patch}));
  assert.deepEqual(validateSubmission(payload()).specialties,['Electricidad','Sanitaria']);
});
test('límites distribuidos y captcha invalidado bloquean el envío; falla cerrado si Redis no está disponible',async()=>{
  for(const option of [{rateLimited:true},{badChallenge:true},{hostname:'other.example'},{action:'other-form'},{redisDown:true}]){const f=fixture(option);const result=await f.invoke();assert.ok(result.code>=400);assert.equal(f.calls.filter(c=>c.url.includes('gmail.googleapis')).length,0);}
});
test('envía con Gmail OAuth, destinatario fijo, Reply-To validado y cuerpo UTF-8 sin HTML',async()=>{
  const f=fixture();const result=await f.invoke();assert.equal(result.code,200);assert.deepEqual(result.data,{ok:true});
  const oauth=f.calls.find(c=>c.url.includes('oauth2'));assert.equal(new URLSearchParams(oauth.init.body).get('grant_type'),'refresh_token');
  const send=f.calls.find(c=>c.url.includes('gmail.googleapis'));assert.equal(send.init.headers.Authorization,'Bearer access-private');
  const mime=Buffer.from(JSON.parse(send.init.body).raw,'base64url').toString('utf8');assert.match(mime,/To: recipient@gmail.com\r\n/);assert.match(mime,/Reply-To: perfil@example.com\r\n/);assert.match(mime,/Content-Type: text\/plain; charset=UTF-8/);
  const text=Buffer.from(mime.split('\r\n\r\n')[1].replace(/\r\n/g,''),'base64').toString('utf8');assert.ok(text.includes('Empresa de prueba'));assert.ok(text.includes('Especialidades: Electricidad, Sanitaria'));
  assert.equal(f.logs.length,0);assert.ok(!JSON.stringify([...f.store]).includes('perfil@example.com'));assert.ok(!JSON.stringify([...f.store]).includes('192.0.2.1'));
});
test('el reintento confirmado y los envíos concurrentes no duplican el correo',async()=>{
  const f=fixture();assert.equal((await f.invoke()).code,200);assert.equal((await f.invoke()).code,200);assert.equal(f.calls.filter(c=>c.url.includes('gmail.googleapis')).length,1);
  assert.equal((await f.invoke({body:{...payload(),name:'Otro perfil'}})).code,409);
  const parallel=fixture();const results=await Promise.all([parallel.invoke(),parallel.invoke()]);assert.ok(results.some(r=>r.code===200));assert.equal(parallel.calls.filter(c=>c.url.includes('gmail.googleapis')).length,1);
});
test('un envío incierto conserva el bloqueo, no expone detalles y nunca confirma éxito',async()=>{
  const f=fixture({gmailDown:true});const result=await f.invoke();assert.equal(result.code,502);assert.equal(result.data.ok,undefined);assert.equal((await f.invoke()).code,409);assert.equal(f.calls.filter(c=>c.url.includes('gmail.googleapis')).length,1);assert.deepEqual(f.logs,[['collaborators_mail_failed',{stage:'gmail',environment:'prod'}]]);assert.ok(!JSON.stringify(result).includes('private'));
});

test('producción y pruebas tienen origen de formulario y registros separados',async()=>{const prod=fixture();assert.equal((await prod.invoke({headers:{referer:'https://edilnova.uy/test/colaboradores'}})).code,403);assert.equal((await prod.invoke()).code,200);assert.ok([...prod.store.keys()].every(key=>key.startsWith('prod:')));const trial=fixture({testMode:true});assert.equal((await trial.invoke()).code,403);assert.equal((await trial.invoke({headers:{referer:'https://edilnova.uy/test/colaboradores'}})).code,200);assert.ok([...trial.store.keys()].every(key=>key.startsWith('test:')));});

test('garantía envía un correo específico con destinatario fijo y evita duplicados',async()=>{
  const f=fixture({form:'warranty'});
  assert.equal((await f.invoke()).code,200);
  assert.equal((await f.invoke()).code,200);
  const sends=f.calls.filter(c=>c.url.includes('gmail.googleapis'));
  assert.equal(sends.length,1);
  const mime=Buffer.from(JSON.parse(sends[0].init.body).raw,'base64url').toString('utf8');
  assert.match(mime,/Subject: \[EDILNOVA\] Solicitud de garantia/);
  assert.match(mime,/To: recipient@gmail.com\r\n/);
  assert.match(mime,/Reply-To: cliente@example.com\r\n/);
  const text=Buffer.from(mime.split('\r\n\r\n')[1].replace(/\r\n/g,''),'base64').toString('utf8');
  for(const part of ['COT-2027-001','Dirección de prueba','El inconveniente reapareció','no confirma la cobertura'])assert.ok(text.includes(part));
  assert.ok(!JSON.stringify([...f.store]).includes('cliente@example.com'));
  assert.ok([...f.store.keys()].some(key=>key.startsWith('prod:warranty:submission:')));
});

test('garantía valida campos, inyecciones, límites y excluye el campo oculto de Turnstile',()=>{
  for(const patch of [{reference:''},{address:''},{description:'a'.repeat(1501)},{reference:'a'.repeat(121)},{email:'a@example.com\r\nBcc: other@example.com'},{phone:'abcdef'},{address:'calle\r\notra'},{to:'other@example.com'},{specialties:['Electricidad']},{website:'bot'},{token:''}])assert.throws(()=>validateWarrantySubmission({...warrantyPayload(),...patch}));
  const form=new FormData();for(const [key,value] of Object.entries(warrantyPayload()))form.set(key,value);
  form.set('cf-turnstile-response','hidden-token');
  assert.equal('cf-turnstile-response' in warrantyFields(form),false);
  assert.doesNotThrow(()=>validateWarrantySubmission({...warrantyFields(form),submissionId:id,token:'challenge-token'}));
});

test('garantía rechaza otros formularios y acciones, respeta el apagado y falla cerrado',async()=>{
  const disabled=fixture({form:'warranty',env:{TEST_COLLABORATORS_ENABLED:'false'}});
  assert.deepEqual((await disabled.invoke({method:'GET'})).data,{enabled:false});
  assert.equal((await disabled.invoke()).code,503);assert.equal(disabled.calls.length,0);
  for(const options of [{action:'collaborator_prod'},{action:'warranty_test'},{badChallenge:true},{redisDown:true},{rateLimited:true}]){
    const f=fixture({form:'warranty',...options});assert.ok((await f.invoke()).code>=400);assert.ok(!f.calls.some(c=>c.url.includes('gmail.googleapis')));
  }
  const f=fixture({form:'warranty'});assert.equal((await f.invoke({headers:{referer:'https://edilnova.uy/colaboradores'}})).code,403);
  const trial=fixture({form:'warranty',testMode:true});assert.equal((await trial.invoke()).code,403);assert.equal((await trial.invoke({headers:{referer:'https://edilnova.uy/test/garantias'}})).code,200);
});

test('garantía conserva el bloqueo ante una entrega incierta y comparte los límites globales',async()=>{
  const f=fixture({form:'warranty',gmailDown:true});assert.equal((await f.invoke()).code,502);assert.equal((await f.invoke()).code,409);
  assert.equal(f.calls.filter(c=>c.url.includes('gmail.googleapis')).length,1);
  const collaborators=fixture();await collaborators.invoke();
  const rate=calls=>JSON.parse(calls.find(c=>c.url.includes('redis.example.com')).init.body).slice(2);
  assert.deepEqual(rate(f.calls),rate(collaborators.calls));
});
