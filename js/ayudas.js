'use strict';
/* ===== Ayudas, subvenciones y deducciones para la casa de Rivas =====
   Revisado con fuentes oficiales (AEAT, BOE, BOCM, Comunidad de Madrid, MITECO) el 5/12/2026.
   La colección "ayudas" de la base de datos puede cambiar o añadir fichas (mismo id); "novedades" guarda el resumen de cada sábado. */
const AYUDAS_REV = '5 dic 2026';
const AY_AMB = ['Unión Europea', 'Estado', 'Comunidad de Madrid', 'Rivas-Vaciamadrid'];
const AY_GRUPOS = [['Os interesan', ['aplica', 'probable']], ['Pendientes o por comprobar', ['pendiente', 'revisar']], ['Para saber, y las que no os tocan ahora', ['info', 'no', 'cerrada']]];
const AY_AMB_N = { 'Unión Europea': 'Unión Europea', Estado: 'Estatal', 'Comunidad de Madrid': 'Comunidad de Madrid', 'Rivas-Vaciamadrid': 'Rivas' };
const AY_CAT = { energia: 'Reforma y energía', vivienda: 'Casa y vivienda', hijos: 'Hijos' };
const AY_EST = { aplica: ['Os aplica', 'ok'], probable: ['Probable', 'pro'], pendiente: ['Pendiente de convocatoria', 'pen'], revisar: ['Por comprobar', 'pen'],
  info: ['Para saber', 'inf'], no: ['No os aplica ahora', 'nop'], cerrada: ['Cerrada', 'nop'] };
const AEAT_MAD = 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2025-deducciones-autonomicas/comunidad-madrid';
const AY_BASE = [
  { id: 'irpf-60', ambito: 'Estado', cat: 'energia', estado: 'probable', orden: 1,
    titulo: 'Deducción del 60 % en el IRPF por rehabilitación energética de la casa',
    cuanto: '60 % de lo que paguéis con factura. Base máxima 5.000 € al año por persona (3.000 € de deducción) y 15.000 € en total (9.000 €). Lo que pase de 5.000 € en un año se deduce en los 4 siguientes.',
    vosotros: 'Es la que más os interesa. Cuentan las ventanas, la aerotermia, las placas (y el aislamiento si lo hacéis) si, todo junto, la casa gasta al menos un 30 % menos de energía no renovable o llega a clase A o B. Partís de una E, así que es probable, pero lo tiene que confirmar el certificador. Solo cuenta lo que tenga factura a vuestro nombre y paguéis por banco: el trabajo de vuestros amigos sin factura no entra. Si pagáis a medias, deduce cada uno: hasta 18.000 € entre los dos, repartidos en 3 rentas.',
    condiciones: ['Certificado energético ANTES de empezar (vale si tiene menos de 2 años al inicio de la obra) y otro DESPUÉS.',
      'Mejora de al menos un 30 % del consumo de energía primaria no renovable, o clase energética A o B.',
      'Obras sobre el conjunto de la vivienda unifamiliar.',
      'Pago con tarjeta, transferencia o cheque nominativo; nunca en efectivo.',
      'Facturas a nombre de quien deduce. Se restan las subvenciones que cobréis por lo mismo.',
      'Cantidades pagadas hasta el 31/12/2027.'],
    accion: 'Pedid el certificado energético de ahora antes de tocar nada (diciembre o primeros de enero). Pagad ventanas, aerotermia y placas por banco, con factura a nombre de los dos.',
    plazo: 'Pagos hasta el 31/12/2027',
    norma: 'Disposición adicional 50.ª de la Ley 35/2006 del IRPF (apartado 3), prorrogada por el Real Decreto-ley 7/2026',
    url: 'https://sede.agenciatributaria.gob.es/Sede/irpf/campana-renta/deducciones-eficiencia-energetica/deduccion-obras-rehabilitacion-energetica.html', fuente: 'Agencia Tributaria' },
  { id: 'cae-aerotermia', ambito: 'Estado', cat: 'energia', estado: 'probable', orden: 2,
    titulo: 'Certificados de Ahorro Energético (CAE) por cambiar la caldera de gas por aerotermia',
    cuanto: 'Una empresa os compra el ahorro de energía. En vivienda unifamiliar el ahorro reconocido se multiplica por 2. Orientativo: 1.000–3.000 € (no es una cifra oficial: depende del ahorro calculado y de lo que os ofrezcan).',
    vosotros: 'Encaja: la casa tiene caldera de gas natural y la aerotermia es una bomba de calor con agua (radiadores o fancoils). No es una subvención: lo tramita una empresa ("sujeto delegado"); muchas instaladoras lo incluyen. Ojo: piden acreditar con facturas de invierno que es vuestra vivienda habitual; como compráis en diciembre, preguntad qué facturas valen en vuestro caso.',
    condiciones: ['Sustituir una caldera de combustible fósil por una bomba de calor hidrónica.', 'Actuación iniciada desde el 22/03/2026 y hasta el 30/11/2027.',
      'Facturas de la inversión posteriores al 22/03/2026.', 'Residencia habitual acreditada con facturas de noviembre a marzo (consumo medio > 75 kWh/mes).',
      'Contrato de mantenimiento de al menos 2 años.', 'Solo una solicitud por actuación.'],
    accion: 'Antes de contratar la aerotermia, pedid a 2 o 3 instaladores que incluyan la gestión del CAE en la oferta y cuánto os pagan por él.',
    plazo: 'Solicitudes del 15/01/2027 al 31/12/2027',
    norma: 'Resolución de 3 de noviembre de 2026 de la Dirección General de Planificación y Coordinación Energética (BOE 7/11/2026), dentro del sistema CAE del Real Decreto 36/2023',
    url: 'https://www.boe.es/boe/dias/2026/11/07/pdfs/BOE-A-2026-23367.pdf', fuente: 'BOE (MITECO)' },
  { id: 'ibi-solar', ambito: 'Rivas-Vaciamadrid', cat: 'energia', estado: 'probable', check: 'catastro', orden: 3,
    titulo: 'Bonificación del IBI por poner placas solares',
    cuanto: 'Durante 3 años: 50 % (máx. 250 €/año) si el valor catastral es de 35.000 a 149.999 €; 30 % (máx. 200 €) de 150.000 a 199.999 €; 20 % (máx. 150 €) de 200.000 a 300.000 €.',
    vosotros: 'Vuestras placas (≈ 5 kWp) pasan del mínimo de 4 kW. Hace falta legalizarlas (declaración responsable) y el informe de conformidad del Ayuntamiento. El valor catastral viene en el recibo del IBI.',
    condiciones: ['Primera instalación de autoconsumo en una casa ya construida.', 'Potencia mínima 4,0 kW (en los primeros 300 m² construidos).',
      'Informe de Conformidad del Ayuntamiento antes de pedirla.', 'Memoria técnica y certificado de la instalación registrados en la Comunidad (EICI), firmados por instalador autorizado.',
      'El titular del catastro debe ser el dueño de la instalación.', 'La cuota del IBI no puede quedar por debajo de 100 €.'],
    accion: 'Que la instaladora tramite la legalización y os dé los papeles. Pedid la bonificación dentro de los 3 años siguientes al informe.',
    plazo: '3 años desde el informe de conformidad',
    norma: 'Ordenanza fiscal n.º 2 del IBI de Rivas-Vaciamadrid (BOCM 30/12/2021). Hay una modificación aprobada provisionalmente en julio de 2026 para 2027: la reviso.',
    url: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2021/12/30/BOCM-20211230-98.PDF', fuente: 'BOCM · Ayuntamiento de Rivas' },
  { id: 'icio-solar', ambito: 'Rivas-Vaciamadrid', cat: 'energia', estado: 'probable', orden: 4,
    titulo: 'Bonificación del 50 % del ICIO de las placas',
    cuanto: 'La mitad del impuesto de obras de la instalación de placas: poco dinero, unos 100–150 € en vuestro caso.',
    vosotros: 'Solo si legalizáis las placas con declaración responsable, que también hace falta para la del IBI.',
    condiciones: ['Mismas potencias mínimas que la del IBI.', 'Pedirla en los 10 días siguientes a presentar la declaración responsable.'],
    accion: 'Que la instaladora la pida a la vez que la declaración responsable.', plazo: '10 días desde la declaración responsable',
    norma: 'Ordenanza fiscal del ICIO de Rivas-Vaciamadrid, art. 4 (BOCM 30/12/2021)', url: 'https://www.bocm.es/boletin/CM_Orden_BOCM/2021/12/30/BOCM-20211230-98.PDF', fuente: 'BOCM · Ayuntamiento de Rivas' },
  { id: 'renove-ventanas', ambito: 'Comunidad de Madrid', cat: 'energia', estado: 'pendiente', orden: 5,
    titulo: 'Plan Renove de Ventanas',
    cuanto: 'En la última convocatoria, hasta 3.000 € por vivienda; de media se dieron 898 €.',
    vosotros: 'Ahora no está abierto y la Comunidad no ha dicho cuándo saldrá otro. Si abre antes de que compréis las ventanas, os interesa. Lo que os den se resta de la base de la deducción del 60 %.',
    condiciones: ['Cambiar ventanas antiguas por otras más eficientes en una vivienda de la Comunidad de Madrid.', 'Lo gestiona la Fundación de la Energía de la Comunidad de Madrid (FENERCOM).', 'Mirad en las bases si vale lo comprado antes de que se abra.'],
    accion: 'Os aviso si abre. Antes de pagar las ventanas, mirad aquí si hay convocatoria.', plazo: 'Sin convocatoria abierta (la última fue la de 2024–2025)',
    norma: 'Orden 4494/2024 (bases) y Resolución de FENERCOM de 17/12/2024 (convocatoria)', url: 'https://www.comunidad.madrid/node/117218', fuente: 'Comunidad de Madrid' },
  { id: 'plan-estatal', ambito: 'Estado', cat: 'energia', estado: 'pendiente', orden: 6,
    titulo: 'Plan Estatal de Vivienda 2026–2030: mejora de la vivienda',
    cuanto: 'Hasta el 40 % de la obra, con un máximo de 7.500 € por vivienda.',
    vosotros: 'Incluye unifamiliares, pero la convoca la Comunidad de Madrid y aún no lo ha hecho. Pide licencia o declaración responsable, técnico y facturas: con la obra sin licencia ni factura, como mucho entraría lo facturado (ventanas, aerotermia, placas). Si abre tarde, puede que no valga lo ya empezado.',
    condiciones: ['Certificado energético antes y después si la ayuda pasa de 5.000 €.', '12 meses para hacer la obra.', 'Licencia o título habilitante y certificado de inicio para cobrar anticipos.'],
    accion: 'Os aviso cuando la Comunidad publique la convocatoria.', plazo: 'Pendiente de convocatoria en Madrid',
    norma: 'Real Decreto 326/2026, Plan Estatal de Vivienda 2026–2030 (BOE 23/04/2026)', url: 'https://www.boe.es/boe/dias/2026/04/23/', fuente: 'BOE' },
  { id: 'irpf-20-40', ambito: 'Estado', cat: 'energia', estado: 'no', orden: 7,
    titulo: 'Deducciones del 20 % y del 40 % por mejoras en la vivienda',
    cuanto: '20 % (base hasta 5.000 €/año) o 40 % (hasta 7.500 €/año).',
    vosotros: 'Hoy solo valen para obras de 2026 y la vuestra es de 2027. Además no se suman a la del 60 % por la misma obra, que es mejor. Si las prorrogan, os aviso.',
    condiciones: ['20 %: reducir al menos un 7 % la demanda de calefacción y refrigeración.', '40 %: reducir al menos un 30 % el consumo de energía primaria no renovable o llegar a clase A o B.', 'Certificado energético antes y después.'],
    accion: 'Nada por ahora.', plazo: 'Hasta el 31/12/2026', norma: 'Disposición adicional 50.ª de la Ley del IRPF, apartados 1 y 2 (Real Decreto-ley 7/2026)',
    url: 'https://sede.agenciatributaria.gob.es/Sede/todas-noticias/2026/marzo/23/medidas-materia-tributacion.html', fuente: 'Agencia Tributaria' },
  { id: 'irpf-autoconsumo', ambito: 'Estado', cat: 'energia', estado: 'no', orden: 8,
    titulo: 'Deducción por instalar autoconsumo (placas)',
    cuanto: '10 % en vivienda unifamiliar, con base máxima de 5.000 € al año (máximo 500 €).',
    vosotros: 'Solo para instalaciones hechas en 2026; vuestras placas serán de 2027. Las placas sí pueden contar dentro de la del 60 % si mejoran el certificado.',
    condiciones: ['Instalación de autoconsumo renovable hecha en 2026.', 'Pagos por banco, nunca en efectivo.'],
    accion: 'Nada salvo que la prorroguen.', plazo: 'Instalaciones de 2026', norma: 'Disposición adicional 62.ª de la Ley del IRPF, creada por el Real Decreto-ley 7/2026',
    url: 'https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa-2026/principales-novedades-tributarias-introducidas-real-marzo.html', fuente: 'Agencia Tributaria' },
  { id: 'iva-10', ambito: 'Estado', cat: 'energia', estado: 'info', orden: 9,
    titulo: 'IVA del 10 % en obras de vivienda',
    cuanto: '10 % en vez del 21 % sobre lo que os facture una empresa por la obra.',
    vosotros: 'Solo afecta a lo que lleve factura. Si el material pasa del 40 % del precio, la empresa aplica el 21 %: en ventanas, aerotermia y placas suele pasar, por eso en la app van al 21 %. Si os facturan al 10 %, cambiadlo en la partida.',
    condiciones: ['Vivienda de un particular para uso propio.', 'Obra de renovación o reparación en casa con más de 2 años.', 'Materiales que pone la empresa ≤ 40 % del precio sin IVA.', 'Pagad por banco.'],
    accion: 'Pedid que el presupuesto diga el tipo de IVA y el peso del material.', plazo: 'Permanente', norma: 'Art. 91.Uno.2.10.º de la Ley 37/1992 del IVA', url: '', fuente: 'Agencia Tributaria' },
  { id: 'prtr', ambito: 'Unión Europea', cat: 'energia', estado: 'cerrada', orden: 10,
    titulo: 'Ayudas europeas Next Generation de rehabilitación ("hasta 21.400 €")',
    cuanto: 'Hasta 21.400 € por vivienda en rehabilitación de edificios.',
    vosotros: 'Es la noticia que visteis: ese programa cerró el 30/06/2026. Ya no se puede pedir.',
    condiciones: ['Programas del Plan de Recuperación (fondos Next Generation EU).'], accion: 'Nada.', plazo: 'Cerrado el 30/06/2026',
    norma: 'Real Decreto 853/2021 (programas de rehabilitación del Plan de Recuperación)', url: '', fuente: 'Ministerio de Vivienda' },
  { id: 'fondo-clima', ambito: 'Unión Europea', cat: 'energia', estado: 'no', orden: 11,
    titulo: 'Fondo Social para el Clima (Plan Social para el Clima 2026–2032)',
    cuanto: '9.099 M€ en España para 2026–2032, de ellos 4.723 M€ para edificios.',
    vosotros: 'Está pensado para hogares vulnerables y aún es un borrador (el Gobierno lo envía a Bruselas a final de 2026). Lo vigilo por si sale alguna línea para todos.',
    condiciones: ['Hogares y microempresas vulnerables.'], accion: 'Nada por ahora.', plazo: 'Sin convocatorias',
    norma: 'Reglamento (UE) 2023/955 del Fondo Social para el Clima', url: 'https://www.miteco.gob.es/es/energia/estrategia-normativa/plan-social-para-el-clima--pspc-.html', fuente: 'MITECO' },
  { id: 'rivas-reforma', ambito: 'Rivas-Vaciamadrid', cat: 'energia', estado: 'revisar', orden: 12,
    titulo: 'Ayudas del Ayuntamiento para reformar', cuanto: '—',
    vosotros: 'No he encontrado ayudas propias del Ayuntamiento para reformar viviendas privadas; solo las bonificaciones de las placas. Lo sigo mirando cada sábado.',
    condiciones: [], accion: 'Nada.', plazo: '—', norma: '—', url: 'https://www.rivasciudad.es', fuente: 'Ayuntamiento de Rivas' },
  /* vivienda */
  { id: 'reinversion', ambito: 'Estado', cat: 'vivienda', estado: 'aplica', orden: 1,
    titulo: 'No pagar IRPF por vender vuestra casa actual (exención por reinversión)',
    cuanto: 'La ganancia de la venta no tributa si reinvertís lo obtenido en el chalet. Ejemplo: con 100.000 € de ganancia entre los dos, unos 20.000 € de IRPF que no pagaríais.',
    vosotros: 'Os aplica si vendéis vuestra casa actual en los 2 años siguientes a comprar el chalet y ha sido vuestra vivienda habitual al menos 3 años. Se reinvierte el precio de venta menos la hipoteca pendiente que canceláis. La reforma normal no cuenta como reinversión (solo una rehabilitación en sentido fiscal).',
    condiciones: ['Casa vendida: vivienda habitual al menos 3 años.', 'Reinvertir en la nueva vivienda habitual en los 2 años anteriores o posteriores a la venta, de fecha a fecha.',
      'Con hipoteca pendiente, se reinvierte el precio de venta menos el préstamo pendiente.', 'Si reinvertís solo una parte, la exención es proporcional.', 'Se declara en la renta del año de la venta.'],
    accion: 'Guardad escrituras, la cancelación de la hipoteca y los justificantes de pago del chalet. Al vender, declarad la ganancia marcando la reinversión.',
    plazo: '2 años entre la compra del chalet y la venta', norma: 'Art. 38.1 de la Ley 35/2006 del IRPF y art. 41 de su Reglamento',
    url: 'https://sede.agenciatributaria.gob.es/Sede/ayuda/manuales-videos-folletos/manuales-practicos/irpf-2024/c11-ganancias-perdidas-patrimoniales/ganancias-excluidas-gravamen-supuestos-reinversion/transmision-vivienda-habitual-reinversion-importe/exencion.html', fuente: 'Agencia Tributaria' },
  { id: 'mad-vivienda-hijo', ambito: 'Comunidad de Madrid', cat: 'vivienda', estado: 'revisar', check: 'rentaUF', orden: 2,
    titulo: 'Deducción de Madrid por comprar vivienda tras el nacimiento de un hijo',
    cuanto: '10 % del precio de compra (con impuestos y notaría, sin gastos de hipoteca), repartido en 10 años, con un máximo de 1.546,50 € al año: hasta 15.465 €.',
    vosotros: 'Las fechas os encajan: compráis antes de que pasen 3 años desde el nacimiento de vuestros hijos. Lo que decide es la renta: la suma de las bases imponibles de toda la familia no puede pasar de 30.930 € por miembro (123.720 € siendo 4), y se mira el año de compra y cada uno de los 9 siguientes.',
    condiciones: ['Vivienda habitual comprada desde 2023, en los 3 años siguientes al nacimiento del hijo.', 'Vivir en ella en 12 meses.',
      'Suma de las casillas 0435 y 0460 de toda la unidad familiar ≤ 30.930 € × miembros, en el año de compra y en los 9 siguientes.',
      'No se puede juntar con la de municipios en riesgo de despoblación.'],
    accion: 'Mirad las casillas 0435 y 0460 de vuestras rentas y apuntadlas abajo. La norma no dice cómo se reparte entre los dos: confirmadlo con vuestro gestor.',
    plazo: 'Desde la renta de 2026 (año de compra)', norma: 'Arts. 13 y 18.2 del Texto Refundido de tributos cedidos de la Comunidad de Madrid (Decreto Legislativo 1/2010)',
    url: AEAT_MAD + '/adquisicion-vivienda-habitual-nacimiento-adopcion-hijos.html', fuente: 'Agencia Tributaria (manual Renta 2025)' },
  { id: 'hipoteca', ambito: 'Estado', cat: 'vivienda', estado: 'no', orden: 3,
    titulo: 'Deducción por la hipoteca', cuanto: '—',
    vosotros: 'La estatal desapareció para compras desde 2013 y la de Madrid por intereses es para menores de 30 años. No os aplica.',
    condiciones: [], accion: 'Nada.', plazo: '—', norma: 'Ley 35/2006 del IRPF (disposición transitoria 18.ª) y deducciones autonómicas de Madrid', url: AEAT_MAD + '.html', fuente: 'Agencia Tributaria' },
  /* hijos */
  { id: 'maternidad', ambito: 'Estado', cat: 'hijos', estado: 'aplica', orden: 1,
    titulo: 'Deducción por maternidad',
    cuanto: 'Hasta 1.200 € al año por cada hijo menor de 3 años (100 € al mes, se puede cobrar por adelantado) y hasta 1.000 € más al año por gastos de guardería o escuela infantil autorizada.',
    vosotros: 'La aplica la madre: hasta 1.200 € al año por cada hijo mientras tenga menos de 3 años, más el extra de escuela infantil si es un centro autorizado y pagáis cuota. Seguramente ya la cobráis: comprobad el extra de guardería.',
    condiciones: ['Hijo menor de 3 años.', 'La madre debe cumplir los requisitos de actividad o cotización que pide la ley.', 'El extra de guardería solo por lo pagado a centros autorizados y no subvencionado.'],
    accion: 'Revisad en la renta el extra por escuela infantil.', plazo: 'Hasta que cada hijo cumpla 3 años', norma: 'Art. 81 de la Ley 35/2006 del IRPF', url: '', fuente: 'Agencia Tributaria' },
  { id: 'minimo-desc', ambito: 'Estado', cat: 'hijos', estado: 'aplica', orden: 2,
    titulo: 'Mínimo por descendientes', cuanto: '2.400 € por el primer hijo y 2.700 € por el segundo, más 2.800 € por cada menor de 3 años, que no tributan (importes estatales).',
    vosotros: 'Se aplica solo en la renta. En declaraciones separadas se reparte a medias.', condiciones: ['Hijos menores de 25 que conviven con vosotros.'],
    accion: 'Nada.', plazo: 'Cada renta', norma: 'Art. 58 de la Ley 35/2006 del IRPF', url: '', fuente: 'Agencia Tributaria' },
  { id: 'mad-nacimiento', ambito: 'Comunidad de Madrid', cat: 'hijos', estado: 'revisar', check: 'rentaNac', orden: 3,
    titulo: 'Deducción de Madrid por nacimiento', cuanto: '721,70 € por hijo nacido desde 2023, el año del nacimiento y los 2 siguientes.',
    vosotros: 'Tiene límites de renta bajos: 30.930 € por persona (37.322,20 € en conjunta) y 61.860 € para toda la familia.',
    condiciones: ['Base imponible del contribuyente ≤ 30.930 € (37.322,20 € en conjunta).', 'Suma de la unidad familiar ≤ 61.860 €.', 'Se cumple cada uno de los 3 años.'],
    accion: 'Comprobad vuestras casillas.', plazo: 'Año de nacimiento y 2 siguientes', norma: 'Arts. 4 y 18.1 del Texto Refundido de tributos cedidos de Madrid (Decreto Legislativo 1/2010)',
    url: AEAT_MAD + '/nacimiento-adopcion-hijos.html', fuente: 'Agencia Tributaria (manual Renta 2025)' },
  { id: 'mad-educativos', ambito: 'Comunidad de Madrid', cat: 'hijos', estado: 'revisar', check: 'rentaUF', orden: 4,
    titulo: 'Deducción de Madrid por gastos educativos', cuanto: '15 % de escolaridad e idiomas y 5 % del uniforme; hasta 1.031 € por hijo en el primer ciclo de infantil (0–3 años).',
    vosotros: 'La escolaridad solo cuenta en centros privados no concertados. Tiene el mismo límite de renta que la de vivienda por nacimiento.',
    condiciones: ['Suma de bases de la unidad familiar ≤ 30.930 € × miembros.', 'Hijos que dan derecho al mínimo por descendientes.', 'Guardar los justificantes de pago.'],
    accion: 'Comprobad vuestras casillas.', plazo: 'Cada renta', norma: 'Texto Refundido de tributos cedidos de Madrid (Decreto Legislativo 1/2010)',
    url: AEAT_MAD + '/gastos-educativos.html', fuente: 'Agencia Tributaria (manual Renta 2025)' },
  { id: 'mad-cuidado', ambito: 'Comunidad de Madrid', cat: 'hijos', estado: 'revisar', orden: 5,
    titulo: 'Deducción de Madrid por cuidado de hijos menores de 3 años', cuanto: 'Por las cotizaciones de una persona contratada para cuidar a los niños.',
    vosotros: 'Solo si contratáis a una cuidadora dada de alta. Si llega el caso, os detallo condiciones y límites.', condiciones: [], accion: 'Nada por ahora.', plazo: '—',
    norma: 'Texto Refundido de tributos cedidos de Madrid (Decreto Legislativo 1/2010)', url: AEAT_MAD + '.html', fuente: 'Agencia Tributaria' }
];

const safeUrl = u => (typeof u === 'string' && /^https:\/\/[^\s"'<>]+$/.test(u)) ? u : '';
function ayudasList() {
  const by = {}; AY_BASE.forEach(a => { by[a.id] = Object.assign({}, a); });
  Object.entries(S.ayudas || {}).forEach(([id, o]) => {
    if (!o || typeof o !== 'object') return; const prev = by[id] || { id, ambito: 'Estado', cat: 'energia', estado: 'revisar', condiciones: [], orden: 50 };
    const m = Object.assign({}, prev, o, { id }); if (o.estado) delete m.check; by[id] = m;
  });
  return Object.values(by).filter(a => !a.oculta);
}
/* estado según vuestros datos (renta, valor catastral) */
function ayEstado(a) {
  const A = S.cfg.ayudas || {}; const renta = num(A.renta), mi = num(A.miembros) || 4, vc = num(A.catastral);
  if (a.check === 'rentaUF') { const lim = 30930 * mi; if (!(renta > 0)) return { e: 'revisar', nota: `Apuntad abajo la suma de vuestras bases imponibles: el límite para ${mi} miembros es ${eur(lim)}.` };
    return renta <= lim ? { e: 'aplica', nota: `Con lo que habéis apuntado cumplís: ${eur(renta)} de ${eur(lim)} como máximo.` } : { e: 'no', nota: `Con lo que habéis apuntado no: ${eur(renta)} pasa del límite de ${eur(lim)}. Se mira cada año.` }; }
  if (a.check === 'rentaNac') { if (!(renta > 0)) return { e: 'revisar', nota: 'Apuntad abajo la suma de vuestras bases imponibles.' };
    return renta <= 61860 ? { e: 'probable', nota: 'La familia cumple el límite de 61.860 €; falta que cada uno no pase de 30.930 €.' } : { e: 'no', nota: `Con ${eur(renta)} en la familia, pasáis del límite de 61.860 €.` }; }
  if (a.check === 'catastro') { if (!(vc > 0)) return { e: a.estado, nota: 'Apuntad abajo el valor catastral total (recibo del IBI) para saber vuestro tramo.' }; const t = ibiTramo(vc);
    return t ? { e: 'probable', nota: `Con ${eur(vc)} de valor catastral: ${t.pct} % del IBI, hasta ${eur(t.max)} al año durante 3 años.` } : { e: 'no', nota: `Con ${eur(vc)} de valor catastral quedáis fuera de los tramos (35.000–300.000 €).` }; }
  return { e: a.estado, nota: '' };
}
const ibiTramo = vc => vc >= 35000 && vc < 150000 ? { pct: 50, max: 250 } : vc >= 150000 && vc < 200000 ? { pct: 30, max: 200 } : vc >= 200000 && vc <= 300000 ? { pct: 20, max: 150 } : null;

/* ===== simulador: ventanas, aerotermia, placas… cuánto cuesta y cuánto vuelve ===== */
const SIM_PARTS = [
  { k: 'ventanas', ids: ['c0501'], t: 'Ventanas', def: true },
  { k: 'velux', ids: ['c0503'], t: 'Velux de la buhardilla', def: true },
  { k: 'aerotermia', ids: ['d-aerotermia'], t: 'Aerotermia', def: true },
  { k: 'placas', ids: ['d-placas'], t: 'Placas solares', def: true },
  { k: 'persianas', ids: ['c0502'], t: 'Persianas con cajón aislado', def: false },
  { k: 'cubierta', ids: ['p037'], t: 'Aislamiento bajo cubierta', def: false },
  { k: 'fachada', ids: ['p038'], t: 'Aislamiento en cámara de fachada', def: false }
];
const SIM_Y0 = 2027;
function simOpts() { const A = S.cfg.ayudas || {}; return Object.assign({ cumple: true, cae: true, renove: false, estatal: false }, A.sim || {}); }
function simCalc() {
  const A = S.cfg.ayudas || {}; const o = simOpts(); const sel = o.sel || {};
  const items = SIM_PARTS.map(x => { const ps = x.ids.map(id => S.partidas[id]).filter(Boolean); const sp = ps.map(partSplit);
    const on = ps.length > 0 && (sel[x.k] === undefined ? x.def : !!sel[x.k]);
    return Object.assign({}, x, { on, existe: ps.length > 0, sin: sp.reduce((s, q) => s + q.base, 0), con: sp.reduce((s, q) => s + q.con, 0), idea: ps.some(p => !cuenta(p)) }); });
  const act = items.filter(x => x.on); const has = k => act.some(x => x.k === k);
  const ceeP = S.partidas['d-cee']; const cee = act.length && ceeP ? partSplit(ceeP).con : 0; const ceeSin = act.length && ceeP ? partSplit(ceeP).base : 0;
  const coste = act.reduce((s, x) => s + x.con, 0) + cee, sinIva = act.reduce((s, x) => s + x.sin, 0) + ceeSin;
  const pag = num(A.pagadores) === 1 ? 1 : 2;
  const renove = o.renove && has('ventanas') ? 3000 : 0;
  const estatal = o.estatal ? Math.min(7500, 0.4 * coste) : 0;
  const subv = renove + estatal, base = Math.max(0, coste - subv);
  const ded = [0, 0, 0, 0, 0];
  if (o.cumple && base > 0) for (let i = 0; i < pag; i++) { let rest = Math.min(base / pag, 15000); for (let y = 0; y < 5 && rest > 0.5; y++) { const b = Math.min(5000, rest); ded[y] += 0.6 * b; rest -= b; } }
  const cae = has('aerotermia') && o.cae ? [1000, 3000] : [0, 0];
  const t = ibiTramo(num(A.catastral)); const ibiY = has('placas') ? (num(A.catastral) > 0 ? (t ? [t.max, t.max] : [0, 0]) : [150, 250]) : [0, 0];
  const dedT = ded.reduce((s, v) => s + v, 0);
  const min = dedT + cae[0] + ibiY[0] * 3 + subv, max = dedT + cae[1] + ibiY[1] * 3 + subv;
  return { items, act, cee, coste, sinIva, ivaFactura: coste - sinIva, pag, renove, estatal, subv, base, ded, dedT, cae, ibiY, min, max, mid: (min + max) / 2, o };
}

function vAyudas(main) {
  const f = S.ui.ayCat || 'todas'; const A = S.cfg.ayudas || {}; const r = simCalc();
  const list = ayudasList().map(a => Object.assign(a, { _st: ayEstado(a) }));
  const vis = list.filter(a => f === 'todas' ? true : f === 'aplican' ? ['aplica', 'probable'].includes(a._st.e) : a.cat === f);
  const nov = Object.entries(S.novedades || {}).map(([id, n]) => Object.assign({ id }, n)).filter(n => n && typeof n === 'object').sort((x, y) => String(y.fecha || y.id).localeCompare(String(x.fecha || x.id)));
  const nApl = list.filter(a => ['aplica', 'probable'].includes(a._st.e)).length, nPen = list.filter(a => a._st.e === 'pendiente').length;
  main.innerHTML = `
  <section class="band" style="padding-left:0;padding-right:0">
    <h2>Ayudas y deducciones para vuestro caso</h2>
    <p class="muted">Europeas, estatales, de la Comunidad de Madrid y de Rivas, solo de fuentes oficiales. Revisado el ${h(AYUDAS_REV)}; cada sábado os dejo aquí las novedades. No es asesoramiento fiscal: lo importante, confirmadlo con vuestro gestor.</p>
    <div class="stat c4">
      <div><div class="k">Os aplican o es probable</div><div class="v">${nApl}</div></div>
      <div><div class="k">Pendientes de convocatoria</div><div class="v">${nPen}</div></div>
      <div><div class="k">Podéis recuperar (estimación)</div><div class="v">${keur(r.min)}–${keur(r.max)}</div></div>
      <div><div class="k">Novedades</div><div class="v">${nov.length ? h(fechaCorta(nov[0].fecha || nov[0].id)) : 'el sábado'}</div></div>
    </div>
  </section>
  ${novedadesHTML(nov)}
  ${simHTML(r)}
  <section style="margin-top:22px">
    <div class="row" style="justify-content:space-between"><h3>Todas las ayudas</h3><div class="chips">${[['todas', 'Todas'], ['aplican', 'Os aplican'], ['energia', 'Reforma y energía'], ['vivienda', 'Casa'], ['hijos', 'Hijos']].map(([k, l]) => `<button class="chip ${f === k ? 'on' : ''}" data-act="aycat" data-v="${k}">${l}</button>`).join('')}</div></div>
    ${AY_GRUPOS.map(([tit, es]) => { const xs = vis.filter(a => es.includes(a._st.e)).sort((x, y) => estOrd(x._st.e) - estOrd(y._st.e) || Object.keys(AY_CAT).indexOf(x.cat) - Object.keys(AY_CAT).indexOf(y.cat) || (x.orden || 50) - (y.orden || 50)); return xs.length ? `<h3 class="amb">${h(tit)} <span class="s">(${xs.length})</span></h3><div class="g2">${xs.map(ayCard).join('')}</div>` : ''; }).join('')}
  </section>
  <section class="panel" style="margin-top:22px"><h3>Vuestros datos para afinar</h3><p class="s">Se guardan solo en la app. Con ellos sé qué deducciones de Madrid os tocan y vuestro tramo del IBI.</p>
    <div class="g2">
      <label class="f"><span>Suma de bases imponibles de los dos (casillas 0435 + 0460 de vuestras rentas, €)</span><input inputmode="decimal" value="${h(A.renta == null ? '' : A.renta)}" ${fieldAttrs('cfg', 'main', 'ayudas.renta', 'numnull')}></label>
      <label class="f"><span>Miembros de la unidad familiar</span><input inputmode="numeric" value="${h(A.miembros || 4)}" ${fieldAttrs('cfg', 'main', 'ayudas.miembros', 'num')}></label>
      <label class="f"><span>Valor catastral total del chalet (recibo del IBI, €)</span><input inputmode="decimal" value="${h(A.catastral == null ? '' : A.catastral)}" ${fieldAttrs('cfg', 'main', 'ayudas.catastral', 'numnull')}></label>
      <label class="f"><span>Quién paga las obras con factura</span><select ${fieldAttrs('cfg', 'main', 'ayudas.pagadores', 'num')}>${opt(2, 'Los dos, a medias', A.pagadores || 2)}${opt(1, 'Uno solo', A.pagadores || 2)}</select></label>
    </div></section>`;
}
const estOrd = e => ({ aplica: 0, probable: 1, pendiente: 2, revisar: 3, info: 4, no: 5, cerrada: 6 }[e] ?? 7);
const fechaCorta = d => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || '')); return m ? `${+m[3]}/${+m[2]}/${m[1]}` : String(d || ''); };
function ayTag(e) { const s = AY_EST[e] || AY_EST.revisar; return `<span class="tag est-${s[1]}">${h(s[0])}</span>`; }
function ayCard(a) {
  const st = a._st || ayEstado(a); const u = safeUrl(a.url); const cond = Array.isArray(a.condiciones) ? a.condiciones : [];
  return `<article class="ay est-${(AY_EST[st.e] || AY_EST.revisar)[1]}">
    <div class="row" style="gap:6px">${ayTag(st.e)}<span class="tag amb">${h(AY_AMB_N[a.ambito] || a.ambito || '')}</span><span class="tag info">${h(AY_CAT[a.cat] || a.cat || '')}</span>${a.actualizado ? `<span class="tag info">Actualizado ${h(fechaCorta(a.actualizado))}</span>` : ''}</div>
    <h3>${h(a.titulo)}</h3>
    ${a.cuanto && a.cuanto !== '—' ? `<p><b>Cuánto:</b> ${h(a.cuanto)}</p>` : ''}
    <div class="pv"><b>Para vosotros</b><p>${h(a.vosotros || '')}</p>${st.nota ? `<p class="s" style="color:var(--ink)"><b>${h(st.nota)}</b></p>` : ''}</div>
    ${cond.length ? `<details><summary>Condiciones (${cond.length})</summary><ul>${cond.map(c => `<li>${h(c)}</li>`).join('')}</ul></details>` : ''}
    ${a.accion && a.accion !== 'Nada.' ? `<p><b>Qué hacer:</b> ${h(a.accion)}</p>` : ''}
    <p class="s">${a.plazo && a.plazo !== '—' ? `<b>Plazo:</b> ${h(a.plazo)} · ` : ''}<b>Norma:</b> ${h(a.norma || '—')}${u ? ` · <a href="${h(u)}" target="_blank" rel="noopener">${h(a.fuente || 'Fuente oficial')}</a>` : a.fuente ? ` · ${h(a.fuente)}` : ''}</p>
  </article>`;
}
function novedadesHTML(nov) {
  if (!nov.length) return `<section class="panel nov"><h3>Novedades de los sábados</h3><p class="s">Cada sábado por la mañana reviso BOE, BOCM, Agencia Tributaria, Comunidad de Madrid, Ayuntamiento de Rivas y la UE, y os dejo aquí lo nuevo: qué norma es, qué condiciones pide y qué significa para vosotros. El primer resumen llegará el sábado 12 de diciembre.</p></section>`;
  const all = S.ui.open.nov; const xs = all ? nov : nov.slice(0, 2);
  return `<section style="margin-top:6px"><div class="row" style="justify-content:space-between"><h3>Novedades de los sábados</h3>${nov.length > 2 ? `<button class="ghost sm" data-act="toggle" data-k="nov">${all ? 'Ver menos' : 'Ver todas (' + nov.length + ')'}</button>` : ''}</div>
  ${xs.map(n => { const its = Array.isArray(n.items) ? n.items : []; return `<article class="panel nov" style="margin-top:10px"><div class="row" style="justify-content:space-between"><b>${h(n.titulo || 'Resumen del sábado')}</b><span class="s">${h(fechaCorta(n.fecha || n.id))}</span></div>
    ${n.resumen ? `<p>${h(n.resumen)}</p>` : ''}
    ${its.map(x => { const u = safeUrl(x.url); const c = Array.isArray(x.condiciones) ? x.condiciones : []; return `<div class="novi"><div class="row" style="gap:6px">${x.importancia === 'alta' ? '<span class="tag alto">Importante</span>' : ''}${x.ambito ? `<span class="tag info">${h(x.ambito)}</span>` : ''}</div>
      <b>${h(x.titulo || '')}</b>
      ${x.norma ? `<p class="s"><b>Norma:</b> ${u ? `<a href="${h(u)}" target="_blank" rel="noopener">${h(x.norma)}</a>` : h(x.norma)}${x.fuente ? ' · ' + h(x.fuente) : ''}</p>` : ''}
      ${c.length ? `<ul class="s" style="color:var(--ink)">${c.map(q => `<li>${h(q)}</li>`).join('')}</ul>` : ''}
      ${x.vosotros ? `<p><b>Para vosotros:</b> ${h(x.vosotros)}</p>` : ''}${x.accion ? `<p class="s" style="color:var(--ink)"><b>Qué hacer:</b> ${h(x.accion)}${x.plazo ? ' · <b>Plazo:</b> ' + h(x.plazo) : ''}</p>` : ''}</div>`; }).join('')}</article>`; }).join('')}</section>`;
}
function simHTML(r) {
  const o = r.o; const y = i => SIM_Y0 + i;
  const rows = [0, 1, 2, 3].map(i => ({ y: y(i), ded: r.ded[i], cae: i === 0 ? r.cae : [0, 0], ibi: i >= 1 && i <= 3 ? r.ibiY : [0, 0], sub: i === 0 ? r.subv : 0 })).filter(x => x.ded || x.cae[1] || x.ibi[1] || x.sub);
  const rng = (a, b) => Math.round(a) === Math.round(b) ? eur(a) : `${eur(a)}–${eur(b)}`;
  const pct = r.coste ? r.mid / r.coste * 100 : 0; const neto = Math.max(0, r.coste - r.mid);
  const ck = (path, on, label, extra = '') => `<label class="ck"><input type="checkbox" ${on ? 'checked' : ''} ${fieldAttrs('cfg', 'main', 'ayudas.sim.' + path, 'bool')}> <span>${label}${extra}</span></label>`;
  return `<section class="panel sim" style="margin-top:16px">
    <h3>Ventanas, aerotermia y placas: cuánto cuesta y cuánto vuelve</h3>
    <p class="s">Con los importes del presupuesto. Para recuperar algo, esto tiene que ir con factura y pagado por banco, así que el coste es con IVA. Elegid qué entra:</p>
    <div class="g2" style="margin-top:6px"><div>${r.items.map(x => ck('sel.' + x.k, x.on, `<b>${h(x.t)}</b>`, x.existe ? ` <span class="s">${eur(x.sin)} sin IVA · ${eur(x.con)} con IVA${x.idea ? ' · ahora es idea' : ''}</span>` : ' <span class="s">no está en el presupuesto</span>')).join('')}
      <p class="s">Se suman los certificados energéticos (${eur(r.cee)}), que son obligatorios.</p></div>
      <div>${ck('cumple', o.cumple, 'El certificado confirma una mejora de al menos un 30 % (o clase A/B)', '<br><span class="s">Si no, no hay deducción del 60 %.</span>')}
        ${ck('cae', o.cae, 'Vender los CAE de la aerotermia', ' <span class="s">(1.000–3.000 €, orientativo)</span>')}
        ${ck('renove', o.renove, 'Si abre el Plan Renove de Ventanas', ' <span class="s">(hasta 3.000 €; resta de la base del 60 %)</span>')}
        ${ck('estatal', o.estatal, 'Si abre el Plan Estatal de Vivienda', ' <span class="s">(hasta el 40 %, máx. 7.500 €; exige licencia y técnico)</span>')}</div></div>
    <div class="ivat" style="margin-top:12px">
      <div><div class="k">Coste con factura</div><div class="v">${eur(r.coste)}</div><div class="s">${eur(r.sinIva)} sin IVA + ${eur(r.ivaFactura)} de IVA</div></div>
      <div class="on"><div class="k">Os vuelve (estimación)</div><div class="v">${rng(r.min, r.max)}</div><div class="s">${r.pag === 2 ? 'Pagando a medias, deduce cada uno' : 'Pagando uno solo'}</div></div>
      <div><div class="k">Os cuesta al final</div><div class="v">${eur(neto)}</div><div class="s">recuperáis ≈ ${fmt(pct, 0)} %</div></div>
    </div>
    <div class="meter" style="margin-top:12px" role="img" aria-label="Coste y lo que vuelve"><i style="width:${r.coste ? neto / r.coste * 100 : 0}%;background:var(--ink)"></i><i style="width:${r.coste ? Math.min(r.mid, r.coste) / r.coste * 100 : 0}%;background:var(--green)"></i></div>
    <div class="leg"><span style="--c:var(--ink)">Lo que pagáis al final</span><span style="--c:var(--green)">Lo que vuelve (punto medio)</span></div>
    <div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>Renta del año</th><th class="n">Deducción 60 %</th><th class="n">CAE</th><th class="n">IBI</th><th class="n">Subvención</th><th>Cuándo llega</th></tr></thead><tbody>
      ${rows.map(x => `<tr><td data-l="Año"><b>${x.y}</b></td><td class="n" data-l="Deducción 60 %">${x.ded ? eur(x.ded) : ''}</td><td class="n" data-l="CAE">${x.cae[1] ? rng(x.cae[0], x.cae[1]) : ''}</td><td class="n" data-l="IBI">${x.ibi[1] ? rng(x.ibi[0], x.ibi[1]) : ''}</td><td class="n" data-l="Subvención">${x.sub ? eur(x.sub) : ''}</td><td data-l="Cuándo">${x.ded ? `renta de ${x.y} (junio de ${x.y + 1})` : x.ibi[1] ? `recibo del IBI de ${x.y}` : 'al vender los CAE'}</td></tr>`).join('') || '<tr><td colspan="6">Elegid alguna actuación.</td></tr>'}
    </tbody></table></div>
    <p class="note" style="margin-top:10px">Pedir factura de esto os cuesta ${eur(r.ivaFactura)} de IVA y os devuelve ${eur(r.dedT)} solo en deducciones de IRPF. Cálculo orientativo: supone que pagáis todo en ${SIM_Y0}, que el certificado final es de ${SIM_Y0} y que vuestra cuota estatal del IRPF da para deducirlo. Además ahorraréis en luz y gas cada año, que no está aquí.</p>
  </section>`;
}

/* acciones propias de esta pestaña */
ACT_EXTRA.aycat = t => { S.ui.ayCat = t.dataset.v; render(); };
