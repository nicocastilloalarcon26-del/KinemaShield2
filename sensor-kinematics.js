(function (root) {
  'use strict';

  const DEG_TO_RAD = Math.PI / 180;
  const RAD_TO_DEG = 180 / Math.PI;

  const ORIENTACIONES_SENSOR = {
    'auto-universal': {
      id: 'auto-universal',
      nombre: 'Auto 360° · Cualquier Posición en el Segmento (Recomendado)',
      corto: 'Auto 360°',
      descripcion: 'Detecta automáticamente el plano de movimiento sin importar en qué cara, ángulo o giro del cuerpo coloques el celular.'
    },
    'vertical-anterior': {
      id: 'vertical-anterior',
      nombre: 'Vertical · Cara Anterior',
      corto: 'Vertical Anterior',
      descripcion: 'Celular vertical al frente del segmento (pantalla hacia adelante o hacia ti, puerto USB abajo).'
    },
    'vertical-lateral': {
      id: 'vertical-lateral',
      nombre: 'Vertical · Cara Lateral',
      corto: 'Vertical Lateral',
      descripcion: 'Celular vertical en el costado externo de brazo o pierna (pantalla hacia afuera).'
    },
    'vertical-invertido': {
      id: 'vertical-invertido',
      nombre: 'Vertical · Invertido',
      corto: 'Vertical Invertido',
      descripcion: 'Celular vertical boca abajo en brazalete/funda (puerto USB hacia arriba).'
    },
    'horizontal-banda': {
      id: 'horizontal-banda',
      nombre: 'Horizontal · Banda Transversal',
      corto: 'Horizontal Banda',
      descripcion: 'Celular acostado horizontalmente sobre pecho/esternón o banda ancha.'
    },
    'plano-empeine': {
      id: 'plano-empeine',
      nombre: 'Plano · Empeine / Dorso',
      corto: 'Plano Empeine',
      descripcion: 'Celular plano sobre el empeine o dorso del pie (pantalla arriba, borde superior a los dedos).'
    }
  };

  const PERFILES_MONTAJE = {
    'general.hombro': {
      orientacion: 'auto-universal',
      segmento: 'Brazo distal (cualquier cara o ángulo del húmero)',
      indicacion: 'Sujeta el celular en cualquier cara o posición del brazo; tras pulsar Cero 0°, detecta automáticamente el plano real de elevación.',
      posturaCero: 'Brazo relajado al costado del tronco (0°).',
      svgAnchor: 'brazo'
    },
    'general.codo': {
      orientacion: 'auto-universal',
      segmento: 'Antebrazo proximal (cualquier cara o giro)',
      indicacion: 'Fija el celular en cualquier posición sobre el antebrazo (frente, costado, horizontal o invertido) y pulsa Cero 0°.',
      posturaCero: 'Brazo extendido en línea neutra (0°).',
      svgAnchor: 'antebrazo'
    },
    'general.rodilla': {
      orientacion: 'auto-universal',
      segmento: 'Tibia proximal (cualquier cara bajo la rótula)',
      indicacion: 'Colócalo 3 cm debajo de la rótula en cualquier cara o ángulo de la pierna; se adapta automáticamente al movimiento real.',
      posturaCero: 'De pie con rodilla recta y pie alineado (0°).',
      svgAnchor: 'tibia'
    },
    'general.tobillo': {
      orientacion: 'auto-universal',
      segmento: 'Empeine / dorso del pie o tobillo (cualquier orientación)',
      indicacion: 'Sujeta el celular sobre el empeine o alrededor del tobillo en cualquier posición; calibra Cero 0° antes de mover.',
      posturaCero: 'Pie apoyado plano en el suelo a 90° con la tibia (0°).',
      svgAnchor: 'pie'
    },
    'general.compuesto': {
      orientacion: 'auto-universal',
      segmento: 'Tibia proximal (cualquier cara o giro)',
      indicacion: 'Banda antideslizante bajo la rótula en cualquier posición; separa automáticamente la flexión sagital de la desviación en valgo.',
      posturaCero: 'Postura erguida simétrica antes de saltar o bajar en sentadilla (0°).',
      svgAnchor: 'tibia'
    },

    'beisbol.hombro': {
      orientacion: 'auto-universal',
      segmento: 'Antebrazo / Húmero (brazo de lanzar, cualquier posición)',
      indicacion: 'Fija el sensor en cualquier cara del brazo de lanzar y pulsa Cero 0° para medir rotación externa y desviación.',
      posturaCero: 'Hombro abducido a 90° con antebrazo horizontal al frente (0°).',
      svgAnchor: 'brazo'
    },
    'beisbol.codo': {
      orientacion: 'auto-universal',
      segmento: 'Antebrazo proximal (cualquier cara o ángulo)',
      indicacion: 'Banda 4 cm debajo del pliegue del codo en cualquier posición; separa la flexión principal del estrés en valgo.',
      posturaCero: 'Brazo extendido con palma al frente en neutro anatómico (0°).',
      svgAnchor: 'antebrazo'
    },
    'beisbol.rodilla': {
      orientacion: 'auto-universal',
      segmento: 'Tibia proximal (pierna delantera, cualquier cara)',
      indicacion: 'Pierna adelantada del lanzador, 3 cm bajo la rótula en cualquier posición u orientación.',
      posturaCero: 'De pie en postura neutra antes de la zancada (0°).',
      svgAnchor: 'tibia'
    },
    'beisbol.tobillo': {
      orientacion: 'auto-universal',
      segmento: 'Empeine / tobillo de apoyo (cualquier orientación)',
      indicacion: 'Fijación sobre el calzado o tobillo en cualquier ángulo; calibra Cero 0° en apoyo neutro.',
      posturaCero: 'Pie apoyado plano sobre terreno o montículo (0°).',
      svgAnchor: 'pie'
    },
    'beisbol.compuesto': {
      orientacion: 'auto-universal',
      segmento: 'Brazo dominante (cualquier posición en húmero/antebrazo)',
      indicacion: 'Sensor maestro en el brazo de lanzar en cualquier ángulo; acopla cadena cinética tras calibrar Cero 0°.',
      posturaCero: 'De pie con brazo neutro antes de iniciar el wind-up (0°).',
      svgAnchor: 'brazo'
    },

    'futbol.rodilla': {
      orientacion: 'auto-universal',
      segmento: 'Tibia proximal / espinillera (cualquier cara)',
      indicacion: 'Colócalo en cualquier posición sobre la tibia proximal para capturar flexión de frenado y valgo dinámico.',
      posturaCero: 'De pie con rodilla extendida en postura atlética neutra (0°).',
      svgAnchor: 'tibia'
    },
    'futbol.tobillo': {
      orientacion: 'auto-universal',
      segmento: 'Empeine / botín / tobillo (cualquier orientación)',
      indicacion: 'Perfil bajo sobre empeine o tobillo en cualquier ángulo para aislar inversión lateral y eversión.',
      posturaCero: 'Pie apoyado plano sobre césped antes del cambio de dirección (0°).',
      svgAnchor: 'pie'
    },
    'futbol.hombro': {
      orientacion: 'auto-universal',
      segmento: 'Brazo distal (cualquier cara o giro)',
      indicacion: 'Brazalete en el brazo en cualquier posición para medir elevación y abducción en disputas.',
      posturaCero: 'Brazo relajado al costado del torso en carrera neutra (0°).',
      svgAnchor: 'brazo'
    },
    'futbol.codo': {
      orientacion: 'auto-universal',
      segmento: 'Antebrazo proximal (cualquier orientación)',
      indicacion: '3–5 cm debajo del codo en cualquier ángulo o cara.',
      posturaCero: 'Brazo extendido en línea neutra (0°).',
      svgAnchor: 'antebrazo'
    },
    'futbol.compuesto': {
      orientacion: 'auto-universal',
      segmento: 'Tibia proximal (cualquier cara o ángulo)',
      indicacion: 'Banda bajo la rótula en cualquier posición; captura flexión de frenado y valgo dinámico automáticamente.',
      posturaCero: 'De pie mirando al frente antes de ejecutar el corte (0°).',
      svgAnchor: 'tibia'
    },

    'natacion.hombro': {
      orientacion: 'auto-universal',
      segmento: 'Brazo proximal IP68 (cualquier cara del húmero)',
      indicacion: 'Banda estanca IP68 en el brazo en cualquier orientación; mide elevación y cruce respecto al Cero 0°.',
      posturaCero: 'Brazo extendido pegado al costado del tronco (0°).',
      svgAnchor: 'brazo'
    },
    'natacion.codo': {
      orientacion: 'auto-universal',
      segmento: 'Antebrazo proximal IP68 (cualquier cara)',
      indicacion: 'Fijación estanca 4 cm debajo del codo en cualquier ángulo; alinear en escuadra de 90° antes de pulsar Cero 0°.',
      posturaCero: 'Antebrazo en escuadra de 90° (referencia codo alto neutro).',
      svgAnchor: 'antebrazo'
    },
    'natacion.rodilla': {
      orientacion: 'auto-universal',
      segmento: 'Tibia proximal IP68 (cualquier cara)',
      indicacion: 'Banda estanca bajo la rótula en cualquier orientación; mide flexión en patada de braza y valgo medial.',
      posturaCero: 'Rodilla flexionada a 90° en posición de recobro neutro.',
      svgAnchor: 'tibia'
    },
    'natacion.tobillo': {
      orientacion: 'auto-universal',
      segmento: 'Empeine / tobillo IP68 (cualquier orientación)',
      indicacion: 'Banda plana sumergible sobre el empeine o tobillo en cualquier ángulo.',
      posturaCero: 'Tobillo en escuadra neutra a 90° respecto a la tibia (0°).',
      svgAnchor: 'pie'
    },
    'natacion.compuesto': {
      orientacion: 'auto-universal',
      segmento: 'Esternón / banda pectoral IP68 (cualquier posición)',
      indicacion: 'Celular en el pecho/esternón en cualquier ángulo; detecta automáticamente el eje principal de rolido tras pulsar Cero 0°.',
      posturaCero: 'Nadador en posición hidrodinámica horizontal plana (0° rolido).',
      svgAnchor: 'pecho'
    }
  };

  function obtenerPerfilMontaje(deporte, modoAnalisis, articulacion) {
    const clave = modoAnalisis === 'compuesto' ? `${deporte}.compuesto` : `${deporte}.${articulacion}`;
    return PERFILES_MONTAJE[clave] || PERFILES_MONTAJE['general.rodilla'];
  }

  function eulerToRotationMatrix(alphaDeg, betaDeg, gammaDeg) {
    const a = (alphaDeg || 0) * DEG_TO_RAD;
    const b = (betaDeg || 0) * DEG_TO_RAD;
    const g = (gammaDeg || 0) * DEG_TO_RAD;

    const ca = Math.cos(a), sa = Math.sin(a);
    const cb = Math.cos(b), sb = Math.sin(b);
    const cg = Math.cos(g), sg = Math.sin(g);

    return [
      [ca * cg - sa * sb * sg, -sa * cb, ca * sg + sa * sb * cg],
      [sa * cg + ca * sb * sg,  ca * cb, sa * sg - ca * sb * cg],
      [-cb * sg,                sb,      cb * cg]
    ];
  }

  function transpose3x3(m) {
    return [
      [m[0][0], m[1][0], m[2][0]],
      [m[0][1], m[1][1], m[2][1]],
      [m[0][2], m[1][2], m[2][2]]
    ];
  }

  function multiply3x3(a, b) {
    const out = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        out[i][j] = a[i][0] * b[0][j] + a[i][1] * b[1][j] + a[i][2] * b[2][j];
      }
    }
    return out;
  }

  function upVectorInPhoneFrame(betaDeg, gammaDeg) {
    const b = (betaDeg || 0) * DEG_TO_RAD;
    const g = (gammaDeg || 0) * DEG_TO_RAD;
    const cb = Math.cos(b), sb = Math.sin(b);
    const cg = Math.cos(g), sg = Math.sin(g);
    // Fila 3 de R(alpha, beta, gamma) = vector vertical del mundo en ejes locales del teléfono.
    // Completamente independiente de alpha (dirección horizontal / brújula).
    return [-cb * sg, sb, cb * cg];
  }

  function computeRelativeLocalAngles(calibEuler, currEuler) {
    const u0 = upVectorInPhoneFrame(calibEuler.beta, calibEuler.gamma);
    const ut = upVectorInPhoneFrame(currEuler.beta, currEuler.gamma);

    const dot = Math.max(-1, Math.min(1, u0[0] * ut[0] + u0[1] * ut[1] + u0[2] * ut[2]));
    const thetaDeg = Math.acos(dot) * RAD_TO_DEG;

    if (thetaDeg < 1e-4) {
      return { x: 0, y: 0, z: 0, total: 0 };
    }

    // Producto cruz ut x u0: eje de inclinación en el marco local del teléfono
    const cx = ut[1] * u0[2] - ut[2] * u0[1];
    const cy = ut[2] * u0[0] - ut[0] * u0[2];
    const cz = ut[0] * u0[1] - ut[1] * u0[0];
    const cLen = Math.sqrt(cx * cx + cy * cy + cz * cz);

    if (cLen < 1e-6) {
      // Inversión cercana a 180°
      return { x: thetaDeg, y: 0, z: 0, total: thetaDeg };
    }

    return {
      x: thetaDeg * (cx / cLen),
      y: thetaDeg * (cy / cLen),
      z: thetaDeg * (cz / cLen),
      total: thetaDeg
    };
  }

  function actualizarAutoEje(currentAxis, localAngles) {
    if (currentAxis && typeof currentAxis.x === 'number') {
      return currentAxis;
    }
    const x = localAngles.x || 0;
    const y = localAngles.y || 0;
    const z = localAngles.z || 0;
    const norm = Math.sqrt(x * x + y * y + z * z);
    const mag = typeof localAngles.total === 'number' ? localAngles.total : norm;
    if (mag < 12 || norm < 1e-6) return null;
    return { x: x / norm, y: y / norm, z: z / norm };
  }

  function calcularPlanoDominante(canales) {
    if (!canales || !canales.length) return 'sagital';
    if (canales[0].plano === 'axial' && canales.some(function (c) { return (c.neutro || 0) > 0; })) {
      return 'axial';
    }
    if (canales.some(function (c) { return c.plano === 'sagital'; })) {
      return 'sagital';
    }
    return canales[0].plano || 'sagital';
  }

  function resolverEjePorOrientacion(orientacion, plano, ladoCorporal) {
    const sideSign = ladoCorporal === 'izquierdo' ? -1 : 1;
    const ori = ORIENTACIONES_SENSOR[orientacion] ? orientacion : 'auto-universal';

    if (ori === 'auto-universal') {
      if (plano === 'sagital') return { eje: 'auto-proj', signo: 1, etiqueta: 'Eje principal 3D (Auto)' };
      if (plano === 'frontal') return { eje: 'auto-ortho', signo: sideSign, etiqueta: 'Desviación lateral 3D (Auto)' };
      return { eje: 'auto-ortho', signo: sideSign, etiqueta: 'Rotación/plano sec. 3D (Auto)' };
    }
    if (ori === 'vertical-lateral') {
      if (plano === 'sagital') return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
      if (plano === 'frontal') return { eje: 'x', signo: sideSign, etiqueta: `Pitch X (${sideSign > 0 ? '+' : '-'})` };
      return { eje: 'z', signo: sideSign, etiqueta: `Inclinación Z (${sideSign > 0 ? '+' : '-'})` };
    }
    if (ori === 'vertical-invertido') {
      if (plano === 'sagital') return { eje: 'x', signo: -1, etiqueta: 'Pitch X (-)' };
      if (plano === 'frontal') return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
      return { eje: 'z', signo: -sideSign, etiqueta: `Inclinación Z (${-sideSign > 0 ? '+' : '-'})` };
    }
    if (ori === 'horizontal-banda') {
      if (plano === 'axial') return { eje: 'x', signo: 1, etiqueta: 'Rolido tronco X (+)' };
      if (plano === 'sagital') return { eje: 'y', signo: 1, etiqueta: 'Eje largo Y (+)' };
      return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
    }
    if (ori === 'plano-empeine') {
      if (plano === 'sagital') return { eje: 'x', signo: 1, etiqueta: 'Pitch X (+)' };
      if (plano === 'frontal') return { eje: 'y', signo: sideSign, etiqueta: `Roll Y (${sideSign > 0 ? '+' : '-'})` };
      return { eje: 'y', signo: sideSign, etiqueta: `Roll lateral Y (${sideSign > 0 ? '+' : '-'})` };
    }
    // vertical-anterior
    if (plano === 'sagital') return { eje: 'x', signo: 1, etiqueta: 'Pitch X (+)' };
    if (plano === 'frontal') return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
    return { eje: 'z', signo: sideSign, etiqueta: `Giro Z (${sideSign > 0 ? '+' : '-'})` };
  }

  function calcularValorCanal(localAngles, chCfg, orientacion, ladoCorporal, invertirPolaridad, autoStats) {
    const plano = chCfg.plano || 'sagital';
    const map = resolverEjePorOrientacion(orientacion, plano, ladoCorporal);
    const pol = invertirPolaridad ? -1 : 1;
    const scale = typeof chCfg.escalaImu === 'number' ? chCfg.escalaImu : 1;
    const neutro = typeof chCfg.neutro === 'number' ? chCfg.neutro : 0;

    if (map.eje === 'cero') {
      const def = typeof chCfg.valorInicial === 'number' ? chCfg.valorInicial : Math.max(chCfg.min, neutro);
      const safeVal = Math.max(chCfg.min, Math.min(chCfg.max, Math.round(def)));
      return { valor: safeVal, etiquetaEje: map.etiqueta };
    }

    let rawDelta;
    if (orientacion === 'auto-universal' && autoStats) {
      const esDominante = plano === autoStats.domPlane;
      rawDelta = (esDominante ? autoStats.projDeg : autoStats.orthoDeg) * pol;
    } else if (map.eje === 'total') {
      const tot = typeof localAngles.total === 'number'
        ? localAngles.total
        : Math.sqrt((localAngles.x || 0) * (localAngles.x || 0) + (localAngles.y || 0) * (localAngles.y || 0) + (localAngles.z || 0) * (localAngles.z || 0));
      rawDelta = tot * pol;
    } else {
      rawDelta = (localAngles[map.eje] || 0) * map.signo * pol;
    }

    let valor;
    if (neutro === 0 && !invertirPolaridad) {
      // Simétrico frente a rotación de 180° alrededor del eje central (cámara al frente o hacia ti)
      valor = Math.abs(rawDelta) * scale;
    } else if (neutro === 0 && invertirPolaridad) {
      valor = rawDelta * scale;
    } else {
      valor = neutro + rawDelta * scale;
    }

    const clamped = Math.max(chCfg.min, Math.min(chCfg.max, Math.round(valor)));
    return {
      valor: clamped,
      etiquetaEje: (orientacion === 'auto-universal' && autoStats && plano === autoStats.domPlane)
        ? 'Eje principal 3D (Auto)'
        : map.etiqueta
    };
  }

  function mapearIMUPorColocacion(params) {
    const localAngles = params.localAngles || { x: 0, y: 0, z: 0, total: 0 };
    const canales = params.canales || [];
    const orientacion = params.orientacion || 'auto-universal';
    const ladoCorporal = params.ladoCorporal || 'derecho';
    const invertirPolaridad = Boolean(params.invertirPolaridad);
    const autoAxis = params.autoAxis || null;

    let autoStats = null;
    if (orientacion === 'auto-universal') {
      const x = localAngles.x || 0;
      const y = localAngles.y || 0;
      const z = localAngles.z || 0;
      const mag = typeof localAngles.total === 'number' ? localAngles.total : Math.sqrt(x * x + y * y + z * z);
      let projDeg = mag;
      let orthoDeg = 0;
      if (autoAxis) {
        const dot = x * autoAxis.x + y * autoAxis.y + z * autoAxis.z;
        const rx = x - dot * autoAxis.x;
        const ry = y - dot * autoAxis.y;
        const rz = z - dot * autoAxis.z;
        projDeg = dot;
        orthoDeg = Math.sqrt(rx * rx + ry * ry + rz * rz);
      }
      autoStats = {
        domPlane: calcularPlanoDominante(canales),
        projDeg: projDeg,
        orthoDeg: orthoDeg
      };
    }

    const valores = [];
    const etiquetas = [];

    for (let i = 0; i < canales.length; i++) {
      const ch = canales[i];
      const res = calcularValorCanal(localAngles, ch, orientacion, ladoCorporal, invertirPolaridad, autoStats);
      valores.push(res.valor);
      etiquetas.push(res.etiquetaEje);
    }

    return {
      valores: valores,
      etiquetas: etiquetas,
      mapeoTexto: etiquetas.length >= 2
        ? `Canal A: ${etiquetas[0]} · Canal B: ${etiquetas[1]}${etiquetas[2] ? ` · Canal C: ${etiquetas[2]}` : ''}`
        : (etiquetas[0] || '')
    };
  }

  const api = {
    ORIENTACIONES_SENSOR: ORIENTACIONES_SENSOR,
    PERFILES_MONTAJE: PERFILES_MONTAJE,
    obtenerPerfilMontaje: obtenerPerfilMontaje,
    eulerToRotationMatrix: eulerToRotationMatrix,
    transpose3x3: transpose3x3,
    multiply3x3: multiply3x3,
    upVectorInPhoneFrame: upVectorInPhoneFrame,
    computeRelativeLocalAngles: computeRelativeLocalAngles,
    actualizarAutoEje: actualizarAutoEje,
    calcularPlanoDominante: calcularPlanoDominante,
    resolverEjePorOrientacion: resolverEjePorOrientacion,
    mapearIMUPorColocacion: mapearIMUPorColocacion
  };

  root.KinemaSensorMapping = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
