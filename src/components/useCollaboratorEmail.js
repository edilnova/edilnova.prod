import {useEffect,useRef,useState} from 'react';

let scriptPromise;
function loadTurnstile() {
  if(window.turnstile)return Promise.resolve();
  return scriptPromise ||= new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';script.async=true;script.defer=true;
    script.onload=()=>window.turnstile?resolve():reject(Error());script.onerror=()=>reject(Error());document.head.append(script);
  }).catch(error=>{scriptPromise=null;throw error;});
}

export default function useCollaboratorEmail(base="",form='collaborators') {
  const warranty=form==='warranty';
  const endpoint=base+(warranty?'/api/garantias':'/api/colaboradores');
  const action=(warranty?'warranty':'collaborator')+(base?'_test':'_prod');
  const verificationRef=useRef(null),widget=useRef(null),submissionId=useRef(null),busy=useRef(false),request=useRef(null);
  const [configuration,setConfiguration]=useState(null),[token,setToken]=useState(''),[error,setError]=useState(''),[sending,setSending]=useState(false),[delivered,setDelivered]=useState(false),[revision,setRevision]=useState(0);
  useEffect(()=>{
    const controller=new AbortController();let alive=true;
    fetch(endpoint,{signal:controller.signal,cache:'no-store',credentials:'same-origin'}).then(response=>{if(!response.ok)throw Error();return response.json();}).then(config=>{if(alive)setConfiguration(config.enabled&&typeof config.siteKey==='string'?config:{enabled:false});}).catch(()=>{if(alive)setConfiguration({enabled:false});});
    return()=>{alive=false;controller.abort();request.current?.abort();};
  },[endpoint]);
  useEffect(()=>{
    if(!configuration?.enabled)return;
    let alive=true,observer;
    submissionId.current ||= crypto.randomUUID();
    loadTurnstile().then(()=>{
      const host=verificationRef.current;
      if(!alive||!host)return;
      let currentSize;
      function render() {
        if(!alive)return;
        const size=host.clientWidth>=300?'flexible':'compact';
        if(size===currentSize)return;
        currentSize=size;
        setToken('');
        if(widget.current!==null)window.turnstile.remove(widget.current);
        host.dataset.size=size;
        widget.current=window.turnstile.render(host,{
          sitekey:configuration.siteKey,action,
          cData:submissionId.current,language:'es',size,theme:'light','response-field':false,
          callback:value=>{if(alive)setToken(value);},
          'expired-callback':()=>{if(alive)setToken('');},
          'error-callback':()=>{if(alive){setToken('');setError('No se pudo completar la verificación de seguridad. Inténtelo de nuevo.');}},
        });
      }
      render();
      observer=new ResizeObserver(render);
      observer.observe(host);
    }).catch(()=>{if(alive)setError('No se pudo cargar la verificación de seguridad. Compruebe la conexión y vuelva a abrir esta página.');});
    return()=>{alive=false;observer?.disconnect();if(widget.current!==null){window.turnstile?.remove(widget.current);widget.current=null;}};
  },[configuration,revision,action]);
  function clearResult() {
    setError('');
    if(delivered){setDelivered(false);setToken('');submissionId.current=crypto.randomUUID();setRevision(value=>value+1);}
  }
  async function send(fields,specialties,website) {
    if(busy.current||delivered)return;
    if(!configuration?.enabled){setError('El envío por correo todavía no está habilitado.');return;}
    if(!token){setError('Complete la verificación de seguridad antes de enviar.');return;}
    busy.current=true;setSending(true);setError('');
    request.current=new AbortController();const timeout=setTimeout(()=>request.current?.abort(),65000);
    try {
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',signal:request.current.signal,body:JSON.stringify({...fields,...(!warranty?{specialties}:{}),website,submissionId:submissionId.current,token})});
      const result=await response.json().catch(()=>null);
      if(!response.ok||!result?.ok)throw Error(result?.error||'No se pudo confirmar el envío. No lo repita de inmediato; consulte con EDILNOVA.');
      setDelivered(true);
    } catch(error) {setError(error.name==='AbortError'?'El envío se interrumpió y no pudo confirmarse. No lo repita de inmediato; consulte con EDILNOVA.':error.message);}
    finally {clearTimeout(timeout);busy.current=false;setSending(false);setToken('');if(widget.current!==null)window.turnstile?.reset(widget.current);}
  }
  return {verificationRef,configuration,error,sending,delivered,send,clearResult};
}
