import React, {useEffect, useRef, useState} from 'react';
import './tour.css';

export default function VirtualTour({config, onClose, onCapture, onAddView}) {
  const [help,setHelp] = useState(false);
  const [detail,setDetail] = useState(''), [notice,setNotice]=useState('');
  const canvas = useRef(null), api = useRef(null), [status, setStatus] = useState('Preparando recorrido…'), [error, setError] = useState(''), [quality, setQuality] = useState(config.quality || 'auto');
  useEffect(() => {
    let cancelled = false, dispose;
    const controller = new AbortController();
    setError(''); setStatus('Cargando recorrido…');
    import('./engine.js').then(({createTour}) => {if(cancelled)return {dispose(){}}; return createTour(canvas.current, {...config, quality}, {
      signal: controller.signal,
      status: value => !cancelled && setStatus(value),
      error: value => !cancelled && setError(value),
    });}).then(result => {if (cancelled) result.dispose(); else {api.current = result; dispose = result.dispose;setNotice(result.notice||''); setStatus('');}}).catch(e => {if (!cancelled) setError(e.message || 'No se pudo abrir el recorrido.');});
    return () => {cancelled = true; controller.abort(); dispose?.(); api.current = null;};
  }, [config]);
  return <section className="virtual-tour" aria-label="Recorrido virtual">
    <div className="tour-toolbar">
      <button aria-label="Volver a la entrada" title="Volver a la entrada" onClick={() => api.current?.reset()}><img src="/icons/tour/home.svg" alt="" /></button>
      <label><select aria-label="Calidad" value={quality} onChange={e => {setQuality(e.target.value);api.current?.setQuality(e.target.value);}}><option value="auto">Automática</option><option value="low">Ligera</option><option value="high">Alta</option></select></label>
      {onCapture && <button onClick={() => {const pose = api.current?.capture(); if (pose) onCapture(pose);}}>Usar esta vista</button>}
      {onAddView && <button onClick={() => {const pose=api.current?.capture();if(pose)onAddView(pose);}}>Agregar punto de interés</button>}
      <button aria-label="Ayuda" title="Ayuda" aria-expanded={help} onClick={() => setHelp(!help)}><img src="/icons/tour/help.svg" alt="" /></button>
      {onClose && <button aria-label="Salir del recorrido" title="Salir del recorrido" onClick={onClose}><img src="/icons/tour/close.svg" alt="" /></button>}
    </div>
    <div className="tour-stage">
      <canvas ref={canvas} tabIndex={0} aria-label="Vista 3D. Flechas o WASD para caminar; arrastre para mirar." />
      {status && !error && <p className="tour-message" role="status">{status}</p>}
      {error && <div className="tour-message" role="alert"><p>{error}</p><p>Puede continuar viendo las fotografías del trabajo.</p></div>}
      <div className="tour-pad" aria-label="Controles para caminar">
        {[['forward','↑','Avanzar'],['left','←','Izquierda'],['back','↓','Retroceder'],['right','→','Derecha']].map(([dir,label,title]) => <button key={dir} aria-label={title} onPointerDown={e => {e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); api.current?.move(dir,true);}} onPointerUp={() => api.current?.move(dir,false)} onPointerCancel={() => api.current?.move(dir,false)} onLostPointerCapture={() => api.current?.move(dir,false)} onKeyDown={e => {if([' ','Enter'].includes(e.key)) {e.preventDefault(); api.current?.move(dir,true);}}} onKeyUp={() => api.current?.move(dir,false)} onBlur={() => api.current?.move(dir,false)} title={title}><img src={`/icons/tour/${dir}.svg`} alt="" /></button>)}
      </div>
    </div>
    {help && <p className="tour-help">WASD o flechas: caminar. Arrastrar: mirar. Doble clic: mirar con el mouse; Escape lo libera. En celular, use las flechas y arrastre la vista.</p>}
    {help && notice && <p className="tour-help">{notice}</p>}
    <nav className="tour-views" aria-label="Vistas del ambiente">{config.views?.map((view,i) => <button key={i} onClick={() => {api.current?.go(view);setDetail(view.description||'');}}>{view.label}</button>)}</nav>
    {detail && <p className="tour-help" role="status">{detail}</p>}
  </section>;
}
