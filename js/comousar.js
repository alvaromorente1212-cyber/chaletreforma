'use strict';
/* ===== Cómo usar la app ===== */
function vComoUsar(main) {
  const claude = typeof VIEWS !== 'undefined' && VIEWS.claude;
  const paso = (n, t, d) => `<div class="step"><span class="num">${n}</span><span><b>${t}</b>${d ? `<br><span class="s" style="color:var(--ink)">${d}</span>` : ''}</span></div>`;
  const sec = (t, body) => `<div class="panel"><h3>${t}</h3>${body}</div>`;
  main.innerHTML = `
  <section class="band" style="padding-left:0;padding-right:0"><h2>Cómo sacarle partido a la app</h2>
    <p class="muted">Todo se guarda solo al salir de cada casilla y lo veis los dos al momento. No hay botón de guardar salvo en las ventanas que se abren (partidas, acabados).</p></section>
  <section class="panel ej"><h3>Ejemplo: cambiar el presupuesto de los baños</h3>
    ${paso(1, 'Abre <a href="#presupuesto">Presupuesto</a> y baja hasta «Baños».', 'Si el capítulo está cerrado, toca su título para abrirlo.')}
    ${paso(2, 'Toca la partida, por ejemplo «06.02 Reforma baño en suite».', 'Se abre su ficha.')}
    ${paso(3, 'Cambia el importe en «Sin IVA» o en «Con IVA».', 'El otro se calcula solo con el tipo de IVA de la partida. Si la partida tiene medición (por ejemplo 8 ventanas × 1.500 €), también puedes cambiar la medición o el precio por unidad y el total se recalcula.')}
    ${paso(4, 'Elige si lleva factura.', '«Según ajuste general» sigue lo que pongáis en Resumen (ahora: sin factura). «IVA siempre» es para lo que compráis en tienda o a una empresa. Lo que pagáis de verdad sale en negrita.')}
    ${paso(5, 'Pulsa Guardar.', 'El Resumen, los capítulos y el simulador de Ayudas se actualizan al momento.')}
  </section>
  <section class="g2" style="margin-top:16px;align-items:start">
    ${sec('Sin IVA, con IVA y a pagar', `<p>Cada partida guarda su importe <b>sin IVA</b>, como la hoja de tu cuñado. Con su tipo de IVA (10 % obra, 21 % compras y equipos) la app calcula el importe <b>con IVA</b>.</p>
      <p><b>A pagar</b> es lo que pagaréis de verdad: con IVA si lleva factura y sin IVA si no. En las barras, negro es el importe sin IVA, azul el IVA que pagáis y rayado el IVA que os ahorráis sin factura.</p>
      <p class="s">Las ventanas, la aerotermia y las placas van con factura: sin ella no hay deducciones ni ayudas.</p>`)}
    ${sec('Estados y fases', `<ul><li><b>Idea</b>: no suma; está para no olvidarla. Las ideas de Claude que no estaban en la hoja de tu cuñado van así.</li><li><b>Previsto</b>: suma en el presupuesto.</li><li><b>Pidiendo precios</b>, <b>Contratado</b>, <b>Hecho</b>: suman y además te dicen cómo vas.</li><li><b>Descartada</b>: se queda visible pero no suma.</li></ul>
      <p><b>Fase 1</b> es lo de antes de entrar a vivir y <b>Fase 2</b> lo que puede esperar. Los botones Todo / Fase 1 / Fase 2 filtran Resumen y Presupuesto.</p>`)}
    ${sec('Ofertas de empresas', `<p>En la ficha de una partida, «+ Añadir oferta» guarda empresa, importe y fecha. Marca «Elegida» en la buena: desde ese momento cuenta la oferta y no la estimación. Indica si el importe lleva el IVA incluido.</p>
      <p>«Copiar lista para pedir precios» (en Presupuesto) os da un texto para mandar por WhatsApp o correo.</p>`)}
    ${sec('Colchón e imprevistos', `<p>El colchón es un % sobre todo lo previsto. Ahora es el 6 % de contingencias de la hoja de tu cuñado; se cambia en Resumen → Ajustes. En una casa de 1993 muchos arquitectos recomiendan un 10 %.</p>`)}
    ${sec('Ayudas', `<p>Cada ficha dice si os aplica, cuánto es, qué condiciones pide, la norma y la fuente oficial. El simulador calcula lo que vuelve por ventanas, aerotermia y placas con los importes del presupuesto: si cambiáis un importe, cambia solo.</p>
      <p>Apuntad abajo del todo vuestra suma de bases imponibles y el valor catastral: así sé qué deducciones de Madrid y qué tramo del IBI os tocan. Cada sábado aparecen las novedades arriba.</p>`)}
    ${sec('Planos, 3D y materiales', `<p><b>Planos</b>: toca una estancia para ver medidas, fotos, revisión y acabados. Arrastra esquinas para corregir medidas o escríbelas en Datos. Las medidas con ≈ son estimadas hasta que midáis.</p>
      <p><b>3D</b>: vuelo por la casa y, si subís un escaneo o una foto 360, también se ve.</p>
      <p><b>Materiales</b>: compara suelos, paredes y rodapiés con los m² del plano. Lo que elijáis ahí es de referencia y no suma, porque el presupuesto usa las mediciones de tu cuñado; si queréis que sume, marcad «Cuenta» y descartad la partida equivalente.</p>`)}
    ${sec('Fotos y visita', `<p>En Planos → estancia → Fotos podéis subir fotos o un vídeo (saco fotogramas). En Revisión, responded Sí / No / No sé a cada pregunta durante la visita: lo que marquéis como «Sí» aparece en Avisos del Resumen.</p>`)}
    ${sec('Guía de obra', `<p>El orden de una reforma paso a paso. Marcad lo hecho y los próximos pasos aparecen en el Resumen.</p>`)}
    ${claude ? sec('Pregunta a Claude', `<p>Lee el estado de la app en cada pregunta. Úsalo para dudas concretas («¿qué quito de la fase 1 para no pasarme?»). En Planos → estancia → Claude puede mirar las fotos de una estancia y proponer partidas.</p>`) : ''}
    ${sec('Descargas', `<p>En Presupuesto, «Descargar CSV» os da una hoja con sin IVA, IVA, con IVA y a pagar de cada partida, que se abre en Excel. En Planos podéis bajar la hoja de toma de datos, el plano en SVG y en DXF.</p>`)}
  </section>`;
}
