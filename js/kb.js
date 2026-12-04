/* Base de conocimiento de la reforma. Precios orientativos con IVA, Madrid 2026,
   a partir de guías de precios (Habitissimo, Cronoshare), tiendas y el presupuesto de noviembre. */
window.KB = {
  version: 'dic 2026',

  capitulos: [
    { id: 'gestion', nombre: 'Proyecto, licencia y gestión' },
    { id: 'demol', nombre: 'Demoliciones y protecciones' },
    { id: 'albanil', nombre: 'Albañilería' },
    { id: 'fonta', nombre: 'Fontanería y saneamiento' },
    { id: 'elec', nombre: 'Electricidad y telecomunicaciones' },
    { id: 'clima', nombre: 'Calefacción, clima y energía' },
    { id: 'aisla', nombre: 'Aislamiento' },
    { id: 'carpext', nombre: 'Ventanas y persianas' },
    { id: 'carpint', nombre: 'Puertas, armarios y barandilla' },
    { id: 'suelos', nombre: 'Suelos y alicatados' },
    { id: 'pintura', nombre: 'Paredes, techos y pintura' },
    { id: 'cocina', nombre: 'Cocina' },
    { id: 'banos', nombre: 'Baños' },
    { id: 'ilum', nombre: 'Iluminación' },
    { id: 'exterior', nombre: 'Cubierta, fachada y exterior' },
    { id: 'mobiliario', nombre: 'Mobiliario y decoración' },
    { id: 'otros', nombre: 'Otros' }
  ],

  tipos: [
    { id: 'salon', nombre: 'Salón', humeda: false, habitable: true },
    { id: 'cocina', nombre: 'Cocina', humeda: true, habitable: true },
    { id: 'bano', nombre: 'Baño', humeda: true, habitable: true },
    { id: 'aseo', nombre: 'Aseo', humeda: true, habitable: true },
    { id: 'dormitorio', nombre: 'Dormitorio', humeda: false, habitable: true },
    { id: 'despacho', nombre: 'Despacho', humeda: false, habitable: true },
    { id: 'recibidor', nombre: 'Recibidor', humeda: false, habitable: true },
    { id: 'pasillo', nombre: 'Pasillo / distribuidor', humeda: false, habitable: true },
    { id: 'escalera', nombre: 'Escalera', humeda: false, habitable: true },
    { id: 'vestidor', nombre: 'Vestidor / armario', humeda: false, habitable: true },
    { id: 'lavadero', nombre: 'Lavadero', humeda: true, habitable: true },
    { id: 'buhardilla', nombre: 'Buhardilla', humeda: false, habitable: true },
    { id: 'trastero', nombre: 'Trastero', humeda: false, habitable: false },
    { id: 'garaje', nombre: 'Garaje', humeda: false, habitable: false },
    { id: 'terraza', nombre: 'Terraza', humeda: true, habitable: false, exterior: true },
    { id: 'aparcamiento', nombre: 'Aparcamiento', humeda: false, habitable: false, exterior: true },
    { id: 'exterior', nombre: 'Exterior / jardín', humeda: false, habitable: false, exterior: true },
    { id: 'otro', nombre: 'Otro', humeda: false, habitable: true }
  ],

  huecos: [
    { id: 'puerta', nombre: 'Puerta', ancho: 0.8, alto: 2.03, alf: 0 },
    { id: 'doble', nombre: 'Puerta doble', ancho: 1.4, alto: 2.03, alf: 0 },
    { id: 'paso', nombre: 'Paso sin puerta', ancho: 1.0, alto: 2.1, alf: 0 },
    { id: 'entrada', nombre: 'Puerta de entrada', ancho: 0.9, alto: 2.1, alf: 0 },
    { id: 'ventana', nombre: 'Ventana', ancho: 1.2, alto: 1.2, alf: 0.95 },
    { id: 'balconera', nombre: 'Balconera', ancho: 1.4, alto: 2.15, alf: 0 },
    { id: 'garaje', nombre: 'Puerta de garaje', ancho: 2.4, alto: 2.2, alf: 0 }
  ],

  /* hum: 0 no apto en zonas húmedas, 1 con cuidado, 2 apto. rad: suelo radiante 0 no, 1 con condiciones, 2 ideal.
     ray: resistencia al rayado 1-5. cal: calidez al pisar 1-5. esp: espesor (mm) al ponerlo encima. */
  materiales: [
    { id: 'spc', cat: 'suelo', nombre: 'Vinílico SPC rígido (clic)', ud: 'm2', mat: [15, 40], mo: [10, 18], merma: 7, color: '#b48a5a', hum: 2, ray: 4, cal: 4, rad: 2, encima: true, esp: 6,
      pros: ['Resiste el agua: vale en cocina y baños', 'Cálido y silencioso, cómodo con niños', 'Se pone encima del suelo actual si está plano', 'Rápido: 1–2 días por planta'],
      contras: ['El sol directo muy intenso lo puede dilatar', 'Un objeto punzante lo marca', 'Algo menos natural que la madera'],
      consejo: 'Con perro: capa de uso de 0,55 mm o más y clase 33. Mejor con base acústica integrada.' },
    { id: 'lam', cat: 'suelo', nombre: 'Laminado AC4–AC5 (tarima flotante)', ud: 'm2', mat: [12, 30], mo: [10, 18], merma: 8, color: '#c49a6c', hum: 0, ray: 4, cal: 3, rad: 1, encima: true, esp: 10,
      pros: ['Muy resistente al rayado (AC5)', 'Buen precio', 'Imitación de madera muy realista'],
      contras: ['No sirve en baños; en cocina solo hidrófugo con garantía', 'Suena hueco sin buena base', 'Si se moja la junta, hincha y no tiene arreglo'],
      consejo: 'AC5 / clase 33 si hay perro y niños, con base de 2–3 mm y barrera de vapor.' },
    { id: 'porc', cat: 'suelo', nombre: 'Porcelánico (imitación madera o piedra)', ud: 'm2', mat: [18, 60], mo: [22, 40], merma: 10, color: '#cfc6b8', hum: 2, ray: 5, cal: 1, rad: 2, encima: true, esp: 15,
      pros: ['Casi indestructible: ideal con perro', 'El mejor con suelo radiante o aerotermia', 'Continuidad con terraza si eliges antideslizante'],
      contras: ['Frío y duro: caídas de niños y ruido de pasos', 'Colocación más cara y lenta', 'Encima del actual sube ~1,5 cm: hay que ajustar puertas'],
      consejo: 'Formatos grandes (60×120 o más) piden un suelo muy plano, doble encolado y un buen colocador.' },
    { id: 'madera', cat: 'suelo', nombre: 'Tarima de madera natural (multicapa)', ud: 'm2', mat: [35, 90], mo: [15, 30], merma: 8, color: '#a8774a', hum: 0, ray: 2, cal: 5, rad: 1, encima: true, esp: 14,
      pros: ['La sensación más cálida y natural', 'Se puede lijar si la capa noble es de 3 mm o más', 'Revaloriza la casa'],
      contras: ['Se raya con uñas de perro y juguetes', 'No apta en baños; cuidado en cocina', 'Más cara'],
      consejo: 'Con perro, mejor roble aceitado (se repara por zonas) o barniz de alta resistencia.' },
    { id: 'micro', cat: 'suelo', nombre: 'Microcemento continuo', ud: 'm2', mat: [0, 0], mo: [70, 130], merma: 0, color: '#bdb8ae', hum: 2, ray: 3, cal: 2, rad: 2, encima: true, esp: 3,
      pros: ['Sin juntas: limpio y amplio', 'Se aplica sobre la baldosa actual (2–3 mm)', 'Sirve en suelos, paredes y duchas'],
      contras: ['Depende muchísimo del aplicador', 'Puede fisurar si el soporte se mueve', 'Hay que mantener el sellado'],
      consejo: 'Pide ver obras del aplicador hechas hace 2–3 años, no solo recién terminadas.' },
    { id: 'pulir', cat: 'suelo', nombre: 'Conservar y pulir el suelo actual', ud: 'm2', mat: [0, 0], mo: [10, 22], merma: 0, color: '#d9d2c4', hum: 2, ray: 4, cal: 1, rad: 2, encima: true, esp: 0,
      pros: ['Lo más barato y sin obra', 'Un mármol o terrazo en buen estado queda como nuevo'],
      contras: ['No cambia el estilo', 'No sirve si hay piezas rotas o huecas'],
      consejo: 'En el presupuesto de noviembre aparece mármol o parquet: pide una prueba en una zona antes de decidir.' },

    { id: 'alisado', cat: 'pared', nombre: 'Quitar gotelé y alisar', ud: 'm2', mat: [0, 0], mo: [10, 25], merma: 0, color: '', hum: 1, ray: 0, cal: 0,
      pros: ['Paredes lisas y modernas', 'La mejor base para cualquier pintura'],
      contras: ['Mucho polvo: hazlo antes de los suelos nuevos', 'El gotelé plástico no se rasca: se tapa con pasta (más caro)'],
      consejo: 'Prueba: frota con una esponja muy mojada. Si se ablanda es temple y se rasca; si no, es plástico y se tapa con plaste.' },
    { id: 'pint_lav', cat: 'pared', nombre: 'Pintura lavable mate (clase 1)', ud: 'm2', mat: [2.5, 6], mo: [5, 10], merma: 0, color: '#efece4', hum: 1, ray: 0, cal: 0,
      pros: ['Clase 1 de frote húmedo (UNE-EN 13300): se limpia sin dejar cerco', 'El mate disimula imperfecciones'],
      contras: ['La clase 1 cuesta algo más que una plástica básica'],
      consejo: 'Con niños, clase 1 en pasillos, escalera y dormitorios. Busca también bajo contenido en COV.' },
    { id: 'pint_cer', cat: 'pared', nombre: 'Pintura cerámica antimanchas', ud: 'm2', mat: [5, 10], mo: [5, 10], merma: 0, color: '#e9e6dd', hum: 1, ray: 0, cal: 0,
      pros: ['Repele rotulador y grasa', 'Ideal en zonas de juego y cocina'],
      contras: ['Más cara', 'En acabado satinado los retoques se notan'],
      consejo: 'Úsala en la parte baja de pasillos y en la pared de la mesa del comedor.' },
    { id: 'pint_hum', cat: 'pared', nombre: 'Pintura antimoho (baños y cocina)', ud: 'm2', mat: [4, 8], mo: [5, 10], merma: 0, color: '#f4f4f0', hum: 2, ray: 0, cal: 0,
      pros: ['Con fungicida: evita puntos negros'],
      contras: ['No arregla una humedad: primero ventila o repara'],
      consejo: 'Combínala con un extractor con temporizador o higrostato.' },
    { id: 'azulejo', cat: 'pared', nombre: 'Alicatado cerámico o porcelánico', ud: 'm2', mat: [15, 50], mo: [25, 40], merma: 10, color: '#e6e3dc', hum: 2, ray: 0, cal: 0,
      pros: ['Imprescindible en duchas y frente de cocina', 'Muy duradero'],
      contras: ['Mano de obra cara', 'Juntas que mantener (mejor epoxi en la ducha)'],
      consejo: 'En el baño puedes alicatar solo la zona de ducha y pintar el resto: ahorras y queda actual.' },
    { id: 'papel', cat: 'pared', nombre: 'Papel pintado vinílico', ud: 'm2', mat: [10, 30], mo: [8, 15], merma: 15, color: '#d8cfc0', hum: 1, ray: 0, cal: 0,
      pros: ['Lavable si es vinílico', 'Da carácter a una pared'],
      contras: ['Con niños pequeños, mejor solo en una pared', 'En baños solo vinílico y con buena ventilación'],
      consejo: 'Úsalo en la pared del cabecero o del sofá, no en zonas de paso.' },

    { id: 'pint_techo', cat: 'techo', nombre: 'Pintura de techo blanca mate', ud: 'm2', mat: [2, 4], mo: [5, 9], merma: 0, color: '#ffffff', hum: 1, ray: 0, cal: 0,
      pros: ['Barata y rápida'], contras: ['No tapa el gotelé'], consejo: 'Si el techo tiene gotelé, elige "Quitar gotelé de techos".' },
    { id: 'alisado_techo', cat: 'techo', nombre: 'Quitar gotelé de techos y pintar', ud: 'm2', mat: [2, 4], mo: [16, 32], merma: 0, color: '#ffffff', hum: 1, ray: 0, cal: 0,
      pros: ['Techo liso, mejor reparto de la luz'], contras: ['Más caro que en paredes: se trabaja en altura'], consejo: 'Hazlo a la vez que las paredes para montar el andamio una vez.' },
    { id: 'pladur', cat: 'techo', nombre: 'Falso techo de pladur', ud: 'm2', mat: [0, 0], mo: [25, 45], merma: 0, color: '#ffffff', hum: 1, ray: 0, cal: 0,
      pros: ['Permite downlights y conductos de aire', 'Mejora el aislamiento acústico'],
      contras: ['Pierdes 5–15 cm de altura'],
      consejo: 'Si pones aire por conductos, basta en pasillos y baños; en baños, placa hidrófuga.' },

    { id: 'rod_mdf', cat: 'rodapie', nombre: 'Rodapié MDF lacado blanco', ud: 'ml', mat: [3, 9], mo: [3, 6], merma: 10, color: '#ffffff', hum: 0, ray: 2, cal: 0,
      pros: ['Barato y limpio visualmente'], contras: ['Se golpea con aspiradoras y juguetes'], consejo: 'Elige 7–10 cm hidrófugo (H2O) en planta baja.' },
    { id: 'rod_cer', cat: 'rodapie', nombre: 'Rodapié cerámico a juego', ud: 'ml', mat: [4, 12], mo: [5, 8], merma: 10, color: '#cfc6b8', hum: 2, ray: 5, cal: 0,
      pros: ['Indestructible, ideal con fregona y perro'], contras: ['Más visual'], consejo: 'Úsalo si el suelo es porcelánico.' },
    { id: 'rod_alu', cat: 'rodapie', nombre: 'Rodapié de aluminio / enrasado', ud: 'ml', mat: [10, 20], mo: [6, 10], merma: 10, color: '#9a9a96', hum: 2, ray: 4, cal: 0,
      pros: ['Muy actual y resistente'], contras: ['Más caro y necesita buen alisado'], consejo: 'Encaja con paredes recién alisadas.' }
  ],

  /* Paquetes para sugerir partidas. calc.tipo: fijo, pctObra, porTipos, m2util, m2huecos, udHuecos, porPlanta, m2fachada */
  paquetes: [
    { id: 'arquitecto', cap: 'gestion', nombre: 'Arquitecto: memoria y dirección de obra', calc: { tipo: 'pctObra', min: 3, max: 6 }, nota: 'Honorarios orientativos como % del coste de obra.' },
    { id: 'residuos', cap: 'gestion', nombre: 'Contenedores y gestión de residuos', calc: { tipo: 'fijo', min: 600, max: 1800 } },
    { id: 'amianto', cap: 'demol', nombre: 'Análisis de amianto antes de demoler', calc: { tipo: 'fijo', min: 400, max: 900 }, nota: 'Edificios anteriores a 2002.' },
    { id: 'demolicion', cap: 'demol', nombre: 'Demolición de baños y cocina y desescombro', calc: { tipo: 'porTipos', tipos: ['bano', 'aseo', 'cocina'], min: 600, max: 1500 } },
    { id: 'cocina', cap: 'cocina', nombre: 'Cocina completa (muebles, encimera, electrodomésticos, montaje)', calc: { tipo: 'porTipos', tipos: ['cocina'], min: 15000, max: 30000 } },
    { id: 'bano', cap: 'banos', nombre: 'Reforma completa de baño', calc: { tipo: 'porTipos', tipos: ['bano'], min: 7000, max: 13000 } },
    { id: 'aseo', cap: 'banos', nombre: 'Reforma de aseo', calc: { tipo: 'porTipos', tipos: ['aseo'], min: 3500, max: 6500 } },
    { id: 'ventanas', cap: 'carpext', nombre: 'Ventanas nuevas (PVC o aluminio RPT, bajo emisivo)', calc: { tipo: 'm2huecos', huecos: ['ventana', 'balconera'], min: 300, max: 550 }, nota: 'Por m² de hueco, colocadas.' },
    { id: 'persianas', cap: 'carpext', nombre: 'Persianas con cajón aislado', calc: { tipo: 'udHuecos', huecos: ['ventana', 'balconera'], min: 200, max: 400 } },
    { id: 'puertas', cap: 'carpint', nombre: 'Puertas interiores lacadas', calc: { tipo: 'udHuecos', huecos: ['puerta', 'doble'], min: 250, max: 550 } },
    { id: 'elec', cap: 'elec', nombre: 'Instalación eléctrica nueva (electrificación elevada) y boletín', calc: { tipo: 'm2util', min: 40, max: 70 } },
    { id: 'red', cap: 'elec', nombre: 'Red de datos Cat6 y wifi mallado', calc: { tipo: 'fijo', min: 500, max: 1400 } },
    { id: 've', cap: 'elec', nombre: 'Preinstalación de cargador de coche eléctrico', calc: { tipo: 'fijo', min: 400, max: 1000 } },
    { id: 'fonta', cap: 'fonta', nombre: 'Red nueva de agua (fuera de baños y cocina)', calc: { tipo: 'fijo', min: 3000, max: 6500 } },
    { id: 'camara', cap: 'fonta', nombre: 'Inspección de saneamiento con cámara', calc: { tipo: 'fijo', min: 150, max: 450 } },
    { id: 'placas', cap: 'clima', nombre: 'Placas solares ~5 kWp sin batería', calc: { tipo: 'fijo', min: 5500, max: 7500 } },
    { id: 'bateria', cap: 'clima', nombre: 'Batería para las placas', calc: { tipo: 'fijo', min: 2800, max: 6500 } },
    { id: 'aerotermia', cap: 'clima', nombre: 'Aerotermia (calefacción + agua caliente) con los radiadores', calc: { tipo: 'fijo', min: 9000, max: 17000 }, nota: 'Con radiadores existentes suele necesitar equipo de alta temperatura o radiadores más grandes.' },
    { id: 'acs', cap: 'clima', nombre: 'Bomba de calor solo para agua caliente', calc: { tipo: 'fijo', min: 2000, max: 3500 } },
    { id: 'conductos', cap: 'clima', nombre: 'Aire por conductos (un equipo por planta)', calc: { tipo: 'porPlanta', min: 3500, max: 7000 } },
    { id: 'insuflado', cap: 'aisla', nombre: 'Insuflado de aislamiento en cámara de fachada', calc: { tipo: 'm2fachada', min: 18, max: 35 } },
    { id: 'buhardilla', cap: 'aisla', nombre: 'Aislar bajo cubierta de la buhardilla', calc: { tipo: 'porTipos', tipos: ['buhardilla'], m2: true, min: 18, max: 35 } },
    { id: 'ilum', cap: 'ilum', nombre: 'Iluminación (downlights, focos, LED)', calc: { tipo: 'm2util', min: 15, max: 30 } },
    { id: 'limpieza', cap: 'otros', nombre: 'Limpieza final de obra', calc: { tipo: 'fijo', min: 400, max: 1800 } }
  ],

  /* Revisión por estancia: responde sí / no / no sé. aplica: '*' o lista de tipos. */
  revision: [
    { id: 'gotele', q: '¿Hay gotelé en paredes o techo?', aplica: '*', si: ['info', 'Gotelé', 'Añade "Quitar gotelé y alisar" en Materiales para esta estancia.'] },
    { id: 'grietas', q: '¿Grietas en paredes o techo, sobre todo en diagonal desde esquinas de puertas o ventanas?', aplica: '*', si: ['alto', 'Grietas', 'Que lo vea el arquitecto antes de tapar nada: puede ser un movimiento de estructura o cimentación.'] },
    { id: 'humedad', q: '¿Manchas de humedad, moho, salitre o pintura abombada?', aplica: '*', si: ['alto', 'Humedad', 'Hay que saber el origen (condensación, capilaridad o filtración) antes de pintar, o volverá.'] },
    { id: 'enchufes', q: '¿Enchufes sin toma de tierra o mecanismos muy antiguos?', aplica: '*', si: ['medio', 'Instalación eléctrica', 'Confirma que el presupuesto incluye cableado y circuitos nuevos.'] },
    { id: 'ventana', q: '¿Ventanas sin rotura de puente térmico, con vidrio simple o que dejan pasar aire?', aplica: '*', si: ['medio', 'Ventanas', 'Ya están en el presupuesto: toma el ancho y alto de cada hueco para pedir precio.'] },
    { id: 'suelohueco', q: '¿Baldosas que suenan huecas, levantadas o rotas?', aplica: '*', si: ['medio', 'Suelo hueco', 'No pongas suelo encima: hay que levantarlo y regularizar.'] },
    { id: 'presion', q: '¿Poca presión o agua turbia o rojiza al abrir el grifo?', aplica: ['bano', 'aseo', 'cocina', 'lavadero'], si: ['alto', 'Tuberías', 'Puede haber tubería de hierro galvanizado: renueva la red de agua.'] },
    { id: 'olor', q: '¿Olor a desagüe?', aplica: ['bano', 'aseo', 'cocina', 'lavadero'], si: ['medio', 'Olor a desagüe', 'Revisar sifones, bote sifónico y ventilación; en la reforma se cambian los desagües.'] },
    { id: 'ventilacion', q: '¿No tiene ventana ni extractor?', aplica: ['bano', 'aseo', 'cocina'], si: ['medio', 'Ventilación', 'Pon un extractor con temporizador o higrostato.'] },
    { id: 'banera', q: '¿Tiene bañera?', aplica: ['bano'], si: ['info', 'Bañera', 'Con niños pequeños conviene mantener al menos una bañera en casa; en el resto, plato de ducha extraplano.'] },
    { id: 'gas', q: '¿Cocina o caldera de gas?', aplica: ['cocina'], si: ['info', 'Gas', 'La inducción necesita un circuito propio de 25 A. Si quitas el gas del todo, el instalador debe anular la instalación con certificado.'] },
    { id: 'campana', q: '¿La campana no tiene salida de humos al exterior?', aplica: ['cocina'], si: ['info', 'Campana', 'Valora campana de recirculación con filtro de carbón o abrir salida (si va a fachada, puede necesitar permiso).'] },
    { id: 'uralita', q: '¿Placas onduladas, depósitos, bajantes o conductos de fibrocemento gris (uralita)?', aplica: ['trastero', 'garaje', 'buhardilla', 'exterior', 'aparcamiento', 'lavadero', 'terraza'], si: ['alto', 'Posible amianto', 'No lo toques ni lo taladres. Solo puede retirarlo una empresa inscrita en el RERA.'] },
    { id: 'aislamiento', q: '¿No se ve aislamiento bajo la cubierta?', aplica: ['buhardilla'], si: ['medio', 'Cubierta sin aislar', 'Aislar bajo cubierta es de las mejoras más rentables.'] },
    { id: 'goteras', q: '¿Manchas de goteras en techo o vigas?', aplica: ['buhardilla', 'trastero', 'garaje', 'dormitorio'], si: ['alto', 'Goteras', 'Revisar cubierta e impermeabilización con el arquitecto antes de acabados.'] },
    { id: 'barandilla', q: '¿Barandilla con barrotes horizontales o huecos de más de 10 cm?', aplica: ['escalera', 'terraza'], si: ['medio', 'Barandilla', 'Con niños: sin elementos escalables y huecos que no dejen pasar una esfera de 10 cm (criterio del CTE).'] }
  ],

  revisionCasa: [
    { id: 'cuadro', q: '¿El cuadro eléctrico tiene fusibles o le falta el interruptor diferencial?', si: ['alto', 'Cuadro eléctrico', 'Cambia el cuadro antes de entrar a vivir.'] },
    { id: 'cie', q: '¿Te falta el boletín eléctrico (CIE) o tiene más de 20 años?', si: ['info', 'Boletín eléctrico', 'Lo necesitarás para subir potencia o cambiar el titular.'] },
    { id: 'caldera', q: '¿La caldera tiene más de 12–15 años?', si: ['medio', 'Caldera antigua', 'Valora cambiarla por una de condensación o por aerotermia antes del invierno.'] },
    { id: 'aire', q: '¿Los aires acondicionados son antiguos (gas R-22)?', si: ['medio', 'Aire con R-22', 'Ese gas ya no se puede recargar: cuando fallen habrá que cambiarlos.'] },
    { id: 'camara', q: '¿Atascos frecuentes o arquetas que rebosan?', si: ['medio', 'Saneamiento', 'Pide una inspección con cámara (150–450 €).'] },
    { id: 'cubierta', q: '¿Tejas rotas, goteras o canalones dañados?', si: ['alto', 'Cubierta', 'Arréglalo antes que los acabados interiores.'] },
    { id: 'licencia', q: '¿No sabes si el baño de la buhardilla tiene licencia?', si: ['medio', 'Legalidad de la buhardilla', 'Catastro la tiene como almacén. Pregunta al vendedor y al Ayuntamiento antes de escriturar.'] },
    { id: 'cee', q: '¿Te falta el certificado energético de la venta?', si: ['info', 'Certificado energético', 'Es obligatorio en la compraventa: pídelo, es tu punto de partida.'] }
  ],

  guia: [
    { fase: 'Antes de las llaves', pasos: [
      { id: 'a1', t: 'Reúne los planos', d: 'Ya tienes las fotos del proyecto de 1992. Pide al Ayuntamiento de Rivas copia del expediente de licencia si quieres los originales completos, y descarga del Catastro la consulta descriptiva y gráfica.', q: 'tú' },
      { id: 'a2', t: 'Pide el certificado energético', d: 'Es obligatorio en la venta. Te da la letra actual (en noviembre era E) y datos de envolvente e instalaciones.', q: 'tú' },
      { id: 'a3', t: 'Toma de datos completa', d: 'Por estancia: 4 fotos desde las esquinas a la altura del pecho, techo, suelo, ventanas, cuadro, contadores, caldera y arquetas. Mide largo, ancho y alto con un medidor láser y cada puerta y ventana (ancho × alto). Apúntalo en Planos.', q: 'tú' },
      { id: 'a4', t: 'Escaneo 3D (opcional)', d: 'Tu iPhone 15 Pro Max tiene LiDAR: escanea cada estancia con 3D Scanner App o Polycam, exporta en GLB y súbelo en la pestaña 3D.', q: 'tú' },
      { id: 'a5', t: 'Visita técnica', d: 'Arquitecto: estructura, grietas, humedades y cubierta. Electricista: cuadro, tierra y potencia. Fontanero: presión, tuberías y saneamiento con cámara.', q: 'arquitecto' },
      { id: 'a6', t: 'Descarta amianto', d: 'Casa anterior a 2002: busca fibrocemento en bajantes, depósitos, conductos y cubiertas. Si aparece, solo puede retirarlo una empresa del RERA.', q: 'gremio' }
    ] },
    { fase: 'Definir y contratar', pasos: [
      { id: 'b1', t: 'Prioriza', d: 'Marca cada partida como básica o recomendable y como fase 1 (antes de entrar) o fase 2 (más adelante). Deja un 10 % de colchón.', q: 'tú' },
      { id: 'b2', t: 'Permiso de obra', d: 'El arquitecto decide si basta declaración responsable o hace falta licencia con proyecto. Cuenta ICIO y tasa, y el permiso de vía pública para el contenedor. Pregunta por bonificaciones del ICIO por placas solares antes de presentarlo.', q: 'arquitecto' },
      { id: 'b3', t: 'Pliego igual para todos', d: 'Envía la misma lista de partidas con medidas a 3 empresas o gremios. Solo así se pueden comparar.', q: 'tú' },
      { id: 'b4', t: 'Compara ofertas', d: 'Mete cada oferta en su partida. Desconfía de la muy barata: suele faltar desescombro, ayudas de albañilería o remates.', q: 'tú' },
      { id: 'b5', t: 'Contrato', d: 'Precio cerrado por partidas, plazo con penalización por retraso, pagos por hitos (no más del 10–20 % por adelantado), retención del 5 % hasta la entrega, seguro de responsabilidad civil y quién compra cada material.', q: 'tú' },
      { id: 'b6', t: 'IVA al 10 %', d: 'Vivienda tuya con más de 2 años y materiales del contratista que no pasen del 40 % de la base. Desde el 1 de diciembre de 2026 hay que pagar por banco (transferencia o tarjeta), nunca en efectivo.', q: 'tú' },
      { id: 'b7', t: 'Encarga lo que tarda', d: 'Ventanas, muebles de cocina y algunos suelos o sanitarios tardan 4–8 semanas. Encárgalos con medidas tomadas en obra.', q: 'tú' }
    ] },
    { fase: 'Obra, en este orden', pasos: [
      { id: 'c1', t: 'Protecciones y vaciado', d: 'Proteger escalera, carpinterías que se quedan y el jardín.', q: 'gremio' },
      { id: 'c2', t: 'Demoliciones y desescombro', d: 'Baños, cocina, suelos que se levantan. El amianto, aparte y antes.', q: 'gremio' },
      { id: 'c3', t: 'Albañilería', d: 'Rozas, recrecidos, premarcos de ventanas y puertas.', q: 'gremio' },
      { id: 'c4', t: 'Instalaciones empotradas', d: 'Fontanería, saneamiento, electricidad, datos y climatización. Deja preinstalaciones (placas, cargador, aire).', q: 'gremio' },
      { id: 'c5', t: 'Pruebas y fotos antes de tapar', d: 'Prueba de presión del agua y fotos con un metro de por dónde van tubos y cables. Súbelas a cada estancia: te evitarán taladrar una tubería.', q: 'tú' },
      { id: 'c6', t: 'Ventanas', d: 'Se colocan antes de los alisados y remates.', q: 'gremio' },
      { id: 'c7', t: 'Yesos, gotelé y falsos techos', d: 'Es la fase de más polvo: antes de suelos nuevos.', q: 'gremio' },
      { id: 'c8', t: 'Impermeabilización y cerámica', d: 'Lámina bajo plato de ducha, alicatados y solados de baños y cocina.', q: 'gremio' },
      { id: 'c9', t: 'Primera mano de pintura', d: '', q: 'gremio' },
      { id: 'c10', t: 'Suelos flotantes', d: 'SPC, laminado o madera, con la obra limpia.', q: 'gremio' },
      { id: 'c11', t: 'Puertas, armarios y cocina', d: 'La encimera se mide sobre los muebles ya montados: cuenta 1–2 semanas.', q: 'gremio' },
      { id: 'c12', t: 'Remates', d: 'Última mano de pintura, mecanismos, luces, sanitarios y electrodomésticos.', q: 'gremio' },
      { id: 'c13', t: 'Limpieza y lista de repasos', d: 'Recorre la casa con el contratista y apunta cada repaso antes del último pago.', q: 'tú' }
    ] },
    { fase: 'Después', pasos: [
      { id: 'd1', t: 'Papeles', d: 'Boletín eléctrico, legalización de placas, garantías, manuales y todas las facturas.', q: 'tú' },
      { id: 'd2', t: 'ICIO y retención', d: 'El Ayuntamiento puede liquidar el ICIO con el coste real. Devuelve la retención al contratista al terminar el plazo pactado.', q: 'tú' },
      { id: 'd3', t: 'Seguro de hogar', d: 'Actualiza el valor del continente con la reforma.', q: 'tú' }
    ] }
  ],

  normativa: [
    { t: 'IVA del 10 % en reformas', d: 'Persona física, vivienda terminada hace al menos 2 años y materiales del contratista que no superen el 40 % de la base. Desde el 1 de diciembre de 2026 el pago tiene que ir por banco (Real Decreto-ley 29/2026). Confírmalo con tu gestor.', f: 'Agencia Tributaria', u: 'https://sede.agenciatributaria.gob.es/Sede/iva/iva-operaciones-inmobiliarias/preguntas-frecuentes-sobre-obras-reparaciones-inmuebles.html' },
    { t: 'Deducciones de IRPF por eficiencia energética', d: 'En vivienda (20 % y 40 %) cubren obras pagadas hasta el 31 de diciembre de 2026 (Real Decreto-ley 7/2026). Si la obra es en 2027, hoy no aplican salvo nueva prórroga. Necesitan certificado energético antes y después.', f: 'Agencia Tributaria', u: 'https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa-2026/principales-novedades-tributarias-introducidas-real-marzo.html' },
    { t: 'Deducción por autoconsumo (placas)', d: '10 % para instalaciones en tu vivienda, con un máximo de 5.000 € de base anual, pagadas en 2026. No se puede sumar a la de eficiencia para la misma instalación. Comprueba si sigue vigente cuando instales.', f: 'Agencia Tributaria', u: 'https://sede.agenciatributaria.gob.es/Sede/irpf/novedades-impuesto/novedades-normativa-2026/principales-novedades-tributarias-introducidas-real-marzo.html' },
    { t: 'Electrificación elevada', d: 'Con más de 160 m² útiles la vivienda es de electrificación elevada: previsión mínima de 9.200 W y circuitos adicionales (C6 a C12). El boletín (CIE) es obligatorio en instalaciones nuevas.', f: 'REBT, ITC-BT-10 e ITC-BT-25', u: 'https://www.etsist.upm.es/estaticos/catedra-coitt/web_ICT/Documentacion/guiaREBT25.pdf' },
    { t: 'Amianto', d: 'Prohibido del todo en 2002: una casa de 1993 puede tenerlo en bajantes, depósitos, conductos o cubiertas. Solo pueden intervenir empresas del RERA (RD 396/2006).', f: 'INSST, NTP 1006', u: 'https://www.insst.es/documentacion/colecciones-tecnicas/ntp-notas-tecnicas-de-prevencion/29-serie-ntp-numeros-996-a-1030-ano-2014/nota-tecnica-de-prevencion-ntp-1006' },
    { t: 'ICIO y tasa', d: 'El ICIO es como máximo el 4 % del coste de ejecución material; el tipo exacto de Rivas está en su ordenanza fiscal. La app lo calcula sobre el coste de obra sin IVA.', f: 'Ley de Haciendas Locales', u: '' },
    { t: 'Pintura lavable', d: 'La UNE-EN 13300 clasifica la resistencia al frote húmedo de 1 (la mejor) a 5. Con niños, busca clase 1 en la ficha técnica.', f: 'UNE-EN 13300 / ISO 11998', u: '' }
  ],

  perfil: {
    ninos: ['Pintura clase 1 en pasillos, escalera y dormitorios', 'Grifería termostática en duchas y bañera (evita quemaduras)', 'Al menos una bañera en casa', 'Enchufes con protección infantil', 'Barandilla sin elementos escalables y huecos de menos de 10 cm', 'Vidrio laminado en puertas acristaladas y balconeras', 'Limitadores de apertura en ventanas de dormitorios', 'Suelo cálido (SPC o laminado) en zonas de juego'],
    mascota: ['Suelo AC5 / clase 33, SPC con capa de 0,55 mm o porcelánico', 'Evita madera blanda y moqueta', 'Rodapié resistente (cerámico o MDF hidrófugo)', 'Una ducha para el perro en el lavadero o junto al jardín', 'Mosquiteras reforzadas (anti mascotas)'],
    teletrabajo: ['Cable de red Cat6 hasta el despacho', 'Varios enchufes y USB en la mesa', 'Luz neutra (4.000 K) y regulable', 'Puerta maciza para aislar del ruido', 'Wifi mallado si la casa tiene tres plantas']
  },

  glosario: [
    ['PEM', 'Presupuesto de ejecución material: el coste de obra sin IVA, beneficio industrial ni honorarios. Es la base del ICIO.'],
    ['CIE / boletín', 'Certificado de instalación eléctrica que firma un instalador autorizado.'],
    ['RPT', 'Rotura de puente térmico: el perfil de aluminio lleva una pieza aislante en medio.'],
    ['Bajo emisivo', 'Vidrio con una capa que refleja el calor: aísla mucho más que el doble vidrio normal.'],
    ['SPC', 'Vinílico de núcleo rígido mineral, resistente al agua, que se coloca en clic.'],
    ['AC4 / AC5', 'Clase de resistencia al desgaste del laminado. AC5 es la más alta para vivienda.'],
    ['Capa de uso', 'Espesor de la capa protectora del vinílico. 0,55 mm para uso intenso.'],
    ['ACS', 'Agua caliente sanitaria.'],
    ['Aerotermia', 'Bomba de calor que saca energía del aire exterior para calefacción, agua caliente y, a veces, frío.'],
    ['kWp', 'Potencia pico de una instalación de placas solares.'],
    ['Declaración responsable', 'Trámite en el que declaras que la obra cumple la norma y puedes empezar; el Ayuntamiento comprueba después.'],
    ['Dirección facultativa', 'Técnicos (arquitecto o arquitecto técnico) que dirigen y vigilan la obra.'],
    ['RERA', 'Registro de empresas autorizadas para trabajar con amianto.'],
    ['RCD', 'Residuos de construcción y demolición.'],
    ['ICIO', 'Impuesto municipal sobre construcciones, instalaciones y obras.'],
    ['Recrecido', 'Capa de mortero para subir o nivelar el suelo.'],
    ['Autonivelante', 'Mortero líquido que deja el suelo plano antes de un pavimento.'],
    ['Premarco', 'Marco auxiliar que se fija a la obra y sobre el que se monta la ventana o la puerta.'],
    ['Oscilobatiente', 'Ventana que se abre como puerta o se inclina por arriba para ventilar.']
  ],

  capturas: [
    ['Fotos', 'Por estancia: desde cada esquina, en horizontal y con luz. Detalles: enchufes, cuadro, caldera, ventanas y manchas. En las fotos de detalle pon un metro abierto.'],
    ['Medidas', 'Medidor láser (30–60 €) o la app Medidas del iPhone. Largo, ancho y alto de cada estancia; ancho, alto y altura del alféizar de cada ventana y puerta.'],
    ['Vídeo', 'Un recorrido lento por estancia. En Fotos puedes convertir un vídeo en fotogramas para guardarlos y analizarlos; también me lo puedes pasar por el chat.'],
    ['Escaneo 3D', 'Con LiDAR: 3D Scanner App o Polycam, modo habitación. Exporta en GLB (hasta unos 15 MB) y súbelo en la pestaña 3D.'],
    ['Foto 360', 'Si tienes cámara o app 360, sube la foto panorámica completa (equirectangular) y la verás desde dentro.']
  ],

  fuentes: [
    ['Precios de reforma integral en Rivas (Cronoshare)', 'https://www.cronoshare.com/cuanto-cuesta/reforma-integral/rivas-vaciamadrid'],
    ['Precio de quitar gotelé (Habitissimo)', 'https://www.habitissimo.es/presupuestos/quitar-o-poner-gotele'],
    ['Precio de ventanas de PVC (Habitissimo)', 'https://www.habitissimo.es/presupuestos/ventanas-pvc'],
    ['Precio de instalación eléctrica (Cronoshare)', 'https://www.cronoshare.com/blog/pequenas-reformas-electricas-que-agradeceras/'],
    ['Aire por conductos (Cronoshare)', 'https://www.cronoshare.com/cuanto-cuesta/instalacion-aire-acondicionado-conductos'],
    ['Aerotermia de alta temperatura (Selectra)', 'https://climate.selectra.com/es/aerotermia/alta-temperatura'],
    ['IVA en reformas: cambios desde diciembre (Quipu)', 'https://getquipu.com/blog/iva-reformas/']
  ]
};
