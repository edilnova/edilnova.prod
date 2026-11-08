import React,{useState,useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import VirtualTour from './VirtualTour';
function Preview(){const [config,setConfig]=useState(null);useEffect(()=>{const receive=e=>{if(e.origin===location.origin&&e.source===parent&&e.data?.type==='tour-config')setConfig(e.data.config);};window.addEventListener('message',receive);parent.postMessage({type:'tour-ready'},location.origin);return()=>window.removeEventListener('message',receive);},[]);return config?<VirtualTour config={config} onAddView={pose=>parent.postMessage({type:'tour-add-view',pose},location.origin)} onCapture={pose=>parent.postMessage({type:'tour-pose',pose},location.origin)}/>:<p>Seleccione un modelo en el editor.</p>;}
createRoot(document.getElementById('root')).render(<Preview/>);
