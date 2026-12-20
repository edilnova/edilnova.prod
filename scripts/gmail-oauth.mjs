// Run locally. This callback is never deployed to Vercel.
import {createServer} from 'node:http';
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto';
import {writeFile,access} from 'node:fs/promises';

try {process.loadEnvFile('.env.oauth.local');} catch(error) {if(error.code!=='ENOENT')throw error;}
const clientId=process.env.GMAIL_CLIENT_ID,clientSecret=process.env.GMAIL_CLIENT_SECRET;
if(!clientId||!clientSecret)throw Error('Configure GMAIL_CLIENT_ID y GMAIL_CLIENT_SECRET en .env.oauth.local. No los pase como argumentos.');
const output='.env.gmail-token.local';
try{await access(output);throw Error('Ya existe '+output+'. Conserve el token anterior o retire ese archivo antes de autorizar de nuevo.');}catch(error){if(error.code!=='ENOENT')throw error;}
const redirect='http://127.0.0.1:53682/oauth/callback';
const state=randomBytes(32).toString('base64url'),verifier=randomBytes(48).toString('base64url');
const authorization=new URL('https://accounts.google.com/o/oauth2/v2/auth');
authorization.search=new URLSearchParams({client_id:clientId,redirect_uri:redirect,response_type:'code',scope:'https://www.googleapis.com/auth/gmail.send',access_type:'offline',prompt:'consent',state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'}).toString();
let processing=false;
const server=createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','text/plain; charset=utf-8');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff');
  const url=new URL(req.url,'http://127.0.0.1:53682');
  const received=Buffer.from(url.searchParams.get('state')||'');const expected=Buffer.from(state);
  if(req.method!=='GET'||req.headers.host!=='127.0.0.1:53682'||url.pathname!=='/oauth/callback'||received.length!==expected.length||!timingSafeEqual(received,expected)){res.writeHead(400);res.end('Solicitud de autorización inválida.');return;}
  if(processing){res.writeHead(409);res.end('La autorización ya está en proceso.');return;}
  processing=true;
  try {
    const code=url.searchParams.get('code');if(!code||url.searchParams.has('error'))throw Error();
    const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:clientId,client_secret:clientSecret,code,code_verifier:verifier,redirect_uri:redirect,grant_type:'authorization_code'})});
    if(!response.ok)throw Error();const token=await response.json();
    if(!token.refresh_token||typeof token.refresh_token!=='string'||/[\r\n]/.test(token.refresh_token)||token.scope?.trim()!=='https://www.googleapis.com/auth/gmail.send')throw Error();
    await writeFile(output,'GMAIL_REFRESH_TOKEN='+JSON.stringify(token.refresh_token)+'\n',{flag:'wx',mode:0o600});
    res.end('Autorización completada. El token se guardó en .env.gmail-token.local dentro del proyecto. Copie su valor a Vercel de forma privada y retire el archivo local al terminar.');
    console.log('Token guardado en '+output+'. No comparta ese archivo ni lo incluya en Git.');
  } catch {res.writeHead(400);res.end('No se completó la autorización. Revise la configuración y el permiso gmail.send antes de repetirla.');process.exitCode=1;}
  finally {clearTimeout(timeout);server.close();}
});
const timeout=setTimeout(()=>{console.error('La autorización expiró. Vuelva a ejecutar el asistente.');server.close();process.exitCode=1;},10*60*1000);
server.on('error',error=>{clearTimeout(timeout);console.error(error.code==='EADDRINUSE'?'El puerto 53682 está ocupado por otro proceso. Cierre el asistente de autorización anterior con Ctrl+C y vuelva a ejecutar este comando.':'No se pudo abrir el puerto local de autorización ('+(error.code||'error')+').');process.exitCode=1;});
server.listen(53682,'127.0.0.1',()=>{console.log('Abra este enlace y autorice únicamente la cuenta Gmail de EDILNOVA:');console.log(authorization.href);console.log('Se solicita solo permiso de envío; el asistente no muestra tokens en la terminal.');});
