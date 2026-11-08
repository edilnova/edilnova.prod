# Recorridos virtuales de EDILNOVA

## Arquitectura y uso

El sitio conserva React y Vite. Portfolio carga `VirtualTour` y Babylon.js solamente al pulsar **Recorrer en 3D**. Cada publicación admite `virtualTour` con modelo GLB, posición inicial, vistas, límites, colisiones, luces y espejos. La galería sigue disponible si no hay WebGL o falla una descarga. No requiere servicios de renderizado ni base de datos.

El piloto de La Comercial utiliza el baño preparado con Sweet Home 3D, exportado a OBJ y convertido a GLB autónomo (aproximadamente 3,2 MB). Es una reconstrucción aproximada, no un levantamiento exacto. No se publica automáticamente. Las geometrías y texturas existentes se preservan; la iluminación web no reproduce de manera idéntica el render de Sweet Home 3D.

## Edición local con Blender

1. Instalar Blender desde https://www.blender.org/download/ (gratuito).
2. Abrir/importar el GLB de `public/tours` o importar OBJ + MTL exportados desde Sweet Home 3D. Guardar un maestro `.blend` fuera de `public` y mantener copias de seguridad.
3. Trabajar en metros y comprobar una dimensión conocida; los modelos originales de Sweet Home 3D están en centímetros. Blender usa Z vertical, el exportador glTF convierte a Y vertical. No aplicar la conversión dos veces.
4. Usar materiales Principled BSDF y texturas incorporadas. Aplicar transformaciones, corregir normales y simplificar polígonos. Evitar texturas mayores a 2048 px salvo necesidad justificada.
5. Exportar glTF 2.0 **GLB**, incluyendo únicamente el ambiente visible. La versión inicial usa GLB sin compresión Draco/Meshopt ni texturas KTX2: estas optimizaciones requieren empaquetar los decodificadores correspondientes antes de habilitarlas. No se admiten archivos que descarguen texturas externas.
6. Crear colisiones simples con nombres `COLLIDER_...` o cajas en la configuración. Se ocultan en el visor. La navegación inicial es horizontal, sin escaleras, saltos ni gravedad: altura ocular constante determinada por la vista inicial.
7. Abrir el editor local, seleccionar el trabajo en **Recorridos virtuales**, cargar GLB y previsualizar. `Usar esta vista` captura posición y orientación. Editar límites, cajas y vistas en Configuración del ambiente. Los puntos informativos se agregan desde la vista previa; las colisiones se editan mediante la configuración.
8. Guardar el recorrido, revisar la web y publicar con el procedimiento habitual. Los cambios requieren un nuevo deploy.

## Editor local, instalación reproducible

El editor hermano no está en Git. Esta rama incluye su integración reproducible en `tools/local-editor-tours`. Ejecutar desde este repositorio:

```
node tools/install-local-editor-tours.mjs
```

Después ejecutar `npm install` en `../edilnova_localEditor`, `npm run build` aquí y reiniciar el editor con `npm start`. El editor sirve `dist/viewer.html` y sus assets para usar el mismo visor de producción. Compilar nuevamente al cambiar el visor. El instalador respalda los archivos existentes y es idempotente.

Las escrituras de recorridos usan la misma cola que las publicaciones, comprueban revisión para evitar sobrescritura concurrente y guardan archivos con nombres únicos. Cambiar o quitar un recorrido conserva sus archivos anteriores. El formulario normal conserva `virtualTour`. La configuración pendiente se guarda por trabajo en localStorage; el GLB seleccionado debe volver a elegirse tras recargar antes de guardar. La portada se toma de las fotos de la publicación.

## Contrato de configuración

Coordenadas Y vertical, metros, sistema diestro glTF. `spawn.position` y las vistas expresan posición de los ojos; `yaw` y `pitch` están en radianes. `bounds.min/max` contienen [X,Z]. `colliders` contiene cajas con `position` [X,Y,Z], `size` [ancho,alto,profundidad] y giro Y opcional. Los puntos de entrada y vistas deben situarse fuera de cajas de colisión. `mirrors` identifica el nombre de mesh, un punto del plano y normal; el espejo planar solo se activa en calidad alta. La calidad ligera usa el material del GLB como aproximación. `lights` son focos hacia abajo. Una superficie emisiva no ilumina automáticamente el entorno.

El piloto usa paredes y mobiliario con cajas simplificadas. Sus límites limitan el movimiento al baño. Para varias plantas se necesitará un controlador con suelo o malla de navegación; no ampliar los límites sin agregar colisiones.

## Rendimiento y verificación

Objetivo inicial: modelo menor a 15 MB y 30 FPS en un celular real de gama media. No son métricas certificadas todavía. Calidad automática reduce resolución en dispositivos táctiles o con pocos núcleos y tras detectar cuadros lentos. El visor pausa renderizado en pestañas ocultas y libera recursos al salir. En modelos grandes se puede separar por ambiente y migrar archivos a almacenamiento/CDN; por ahora se alojan estáticamente con el sitio.

Pruebas: `npm run build`, `npm run check:site`, `npx playwright test` (Chrome instalado; servidor de prueba configurado en Playwright). En el editor: `npm test`. Las pruebas cubren carga diferida, salida/foco, errores de carga, móvil, validación GLB y conflictos de revisión. El render automatizado usa GPU por software; no demuestra FPS en teléfonos físicos.

Fuera de esta primera versión: realidad virtual WebXR, puertas animadas, interacción con objetos, generación automática de lightmaps y edición gráfica de colisiones. No subir archivos .blend/.sh3d al directorio público. El modelo web publicado es descargable por visitantes.

En navegadores con renderizado por software se conserva el espejo simplificado incluso al elegir calidad alta, para evitar bloquear la navegación. Las comprobaciones automatizadas no certifican el reflejo en GPU física.
