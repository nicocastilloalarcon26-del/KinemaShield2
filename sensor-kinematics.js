(function (root) {
  'use strict';

  const DEG_TO_RAD = Math.PI / 180;
  const RAD_TO_DEG = 180 / Math.PI;

  const ORIENTACIONES_SENSOR = {
    'vertical-anterior': {
      id: 'vertical-anterior',
      nombre: 'Vertical · Cara Anterior',
      corto: 'Vertical Anterior',
      descripcion: 'Celular vertical al frente del segmento (pantalla hacia adelante, puerto USB abajo).'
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
      orientacion: 'vertical-lateral',
      segmento: 'Brazo distal (cara lateral del húmero)',
      indicacion: 'Coloca el celular en brazalete sobre la cara externa del brazo, pantalla hacia afuera y borde superior hacia el hombro.',
      posturaCero: 'Brazo relajado al costado del tronco (0°).',
      svgAnchor: 'brazo'
    },
    'general.codo': {
      orientacion: 'vertical-lateral',
      segmento: 'Antebrazo proximal (cara externa)',
      indicacion: 'Fija el celular 3–5 cm debajo del codo, pantalla hacia afuera y puerto USB hacia la muñeca.',
      posturaCero: 'Brazo extendido en línea neutra (0°).',
      svgAnchor: 'antebrazo'
    },
    'general.rodilla': {
      orientacion: 'vertical-anterior',
      segmento: 'Tibia proximal (cara antero-lateral)',
      indicacion: 'Colócalo 3 cm debajo de la rótula sin cubrir la articulación; pantalla al frente y puerto USB hacia el tobillo.',
      posturaCero: 'De pie con rodilla recta y pie alineado (0°).',
      svgAnchor: 'tibia'
    },
    'general.tobillo': {
      orientacion: 'plano-empeine',
      segmento: 'Empeine / dorso del pie',
      indicacion: 'Sujeta el celular plano sobre el empeine/cordones con la pantalla arriba y borde superior hacia los dedos.',
      posturaCero: 'Pie apoyado plano en el suelo a 90° con la tibia (0°).',
      svgAnchor: 'pie'
    },
    'general.compuesto': {
      orientacion: 'vertical-anterior',
      segmento: 'Tibia proximal (cara antero-lateral)',
      indicacion: 'Banda antideslizante bajo la rótula con pantalla al frente; mide flexión, valgo y acoplamiento de tobillo.',
      posturaCero: 'Postura erguida simétrica antes de saltar o bajar en sentadilla (0°).',
      svgAnchor: 'tibia'
    },

    'beisbol.hombro': {
      orientacion: 'vertical-lateral',
      segmento: 'Antebrazo / Húmero lateral (brazo de lanzar)',
      indicacion: 'Fija el sensor en cara lateral del antebrazo/brazo con pantalla hacia afuera para registrar rotación externa y abducción.',
      posturaCero: 'Hombro abducido a 90° con antebrazo horizontal al frente (0°).',
      svgAnchor: 'brazo'
    },
    'beisbol.codo': {
      orientacion: 'vertical-anterior',
      segmento: 'Antebrazo proximal (cara anterior)',
      indicacion: 'Banda 4 cm debajo del pliegue del codo, pantalla al frente/palma para priorizar valgo medial (Canal A) y flexión (Canal B).',
      posturaCero: 'Brazo extendido con palma al frente en neutro anatómico (0°).',
      svgAnchor: 'antebrazo'
    },
    'beisbol.rodilla': {
      orientacion: 'vertical-anterior',
      segmento: 'Tibia proximal (pierna delantera de apoyo)',
      indicacion: 'Pierna adelantada del lanzador, 3 cm debajo de la rótula, pantalla al frente.',
      posturaCero: 'De pie en postura neutra antes de la zancada (0°).',
      svgAnchor: 'tibia'
    },
    'beisbol.tobillo': {
      orientacion: 'plano-empeine',
      segmento: 'Empeine del pie de apoyo',
      indicacion: 'Fijación plana sobre el dorso del calzado/empeine con pantalla arriba y borde superior hacia la puntera.',
      posturaCero: 'Pie apoyado plano sobre terreno o montículo (0°).',
      svgAnchor: 'pie'
    },
    'beisbol.compuesto': {
      orientacion: 'vertical-lateral',
      segmento: 'Brazo dominante (húmero/antebrazo lateral)',
      indicacion: 'Sensor maestro en cara lateral del brazo de lanzar; acopla rotación de hombro, valgo de codo y referencia de apoyo.',
      posturaCero: 'De pie con brazo neutro antes de iniciar el wind-up (0°).',
      svgAnchor: 'brazo'
    },

    'futbol.rodilla': {
      orientacion: 'vertical-anterior',
      segmento: 'Tibia proximal (bajo rótula / sobre espinillera)',
      indicacion: 'Cara antero-lateral de la tibia proximal, pantalla al frente y puerto USB hacia el botín.',
      posturaCero: 'De pie con rodilla extendida en postura atlética neutra (0°).',
      svgAnchor: 'tibia'
    },
    'futbol.tobillo': {
      orientacion: 'plano-empeine',
      segmento: 'Empeine / dorso del botín',
      indicacion: 'Perfil bajo sobre empeine del botín con pantalla arriba para aislar inversión lateral (Canal A) y eversión/rotación (Canal B).',
      posturaCero: 'Pie apoyado plano sobre césped antes del cambio de dirección (0°).',
      svgAnchor: 'pie'
    },
    'futbol.hombro': {
      orientacion: 'vertical-lateral',
      segmento: 'Brazo distal (cara lateral)',
      indicacion: 'Brazalete en cara externa del brazo, pantalla hacia afuera y puerto hacia el codo.',
      posturaCero: 'Brazo relajado al costado del torso en carrera neutra (0°).',
      svgAnchor: 'brazo'
    },
    'futbol.codo': {
      orientacion: 'vertical-lateral',
      segmento: 'Antebrazo proximal (cara externa)',
      indicacion: '3–5 cm debajo del codo, pantalla hacia afuera y puerto hacia la muñeca.',
      posturaCero: 'Brazo extendido en línea neutra (0°).',
      svgAnchor: 'antebrazo'
    },
    'futbol.compuesto': {
      orientacion: 'vertical-anterior',
      segmento: 'Tibia proximal (cara antero-lateral)',
      indicacion: 'Banda bajo la rótula con pantalla al frente; captura flexión de frenado, valgo dinámico y rotación tibial.',
      posturaCero: 'De pie mirando al frente antes de ejecutar el corte (0°).',
      svgAnchor: 'tibia'
    },

    'natacion.hombro': {
      orientacion: 'vertical-lateral',
      segmento: 'Brazo proximal IP68 (cara lateral del húmero)',
      indicacion: 'Banda estanca IP68 en cara externa del húmero, pantalla hacia afuera y perfil hidrodinámico bajo.',
      posturaCero: 'Brazo extendido pegado al costado del tronco (0°).',
      svgAnchor: 'brazo'
    },
    'natacion.codo': {
      orientacion: 'vertical-lateral',
      segmento: 'Antebrazo proximal IP68 (cara externa)',
      indicacion: 'Fijación estanca 4 cm debajo del codo, pantalla hacia afuera y borde superior hacia el codo.',
      posturaCero: 'Antebrazo en escuadra de 90° (referencia codo alto neutro).',
      svgAnchor: 'antebrazo'
    },
    'natacion.rodilla': {
      orientacion: 'vertical-anterior',
      segmento: 'Tibia proximal IP68 (cara anterior)',
      indicacion: 'Banda estanca bajo la rótula con pantalla hacia adelante/fondo de piscina.',
      posturaCero: 'Rodilla flexionada a 90° en posición de recobro neutro.',
      svgAnchor: 'tibia'
    },
    'natacion.tobillo': {
      orientacion: 'plano-empeine',
      segmento: 'Empeine del pie IP68',
      indicacion: 'Banda plana sumergible sobre el empeine, pantalla arriba y borde superior hacia los dedos.',
      posturaCero: 'Tobillo en escuadra neutra a 90° respecto a la tibia (0°).',
      svgAnchor: 'pie'
    },
    'natacion.compuesto': {
      orientacion: 'horizontal-banda',
      segmento: 'Esternón (banda pectoral horizontal IP68)',
      indicacion: 'Celular horizontal en el esternón (pantalla al frente/abajo); referencia dual con banda secundaria en brazo.',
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

  function matrixToLocalAxisAnglesDeg(r) {
    const trace = r[0][0] + r[1][1] + r[2][2];
    let w, x, y, z;

    if (trace > 0) {
      const s = 2 * Math.sqrt(Math.max(1e-12, trace + 1));
      w = 0.25 * s;
      x = (r[2][1] - r[1][2]) / s;
      y = (r[0][2] - r[2][0]) / s;
      z = (r[1][0] - r[0][1]) / s;
    } else if (r[0][0] > r[1][1] && r[0][0] > r[2][2]) {
      const s = 2 * Math.sqrt(Math.max(1e-12, 1 + r[0][0] - r[1][1] - r[2][2]));
      w = (r[2][1] - r[1][2]) / s;
      x = 0.25 * s;
      y = (r[0][1] + r[1][0]) / s;
      z = (r[0][2] + r[2][0]) / s;
    } else if (r[1][1] > r[2][2]) {
      const s = 2 * Math.sqrt(Math.max(1e-12, 1 + r[1][1] - r[0][0] - r[2][2]));
      w = (r[0][2] - r[2][0]) / s;
      x = (r[0][1] + r[1][0]) / s;
      y = 0.25 * s;
      z = (r[1][2] + r[2][1]) / s;
    } else {
      const s = 2 * Math.sqrt(Math.max(1e-12, 1 + r[2][2] - r[0][0] - r[1][1]));
      w = (r[1][0] - r[0][1]) / s;
      x = (r[0][2] + r[2][0]) / s;
      y = (r[1][2] + r[2][1]) / s;
      z = 0.25 * s;
    }

    if (w < 0) {
      w = -w; x = -x; y = -y; z = -z;
    }

    const vLen = Math.sqrt(x * x + y * y + z * z);
    if (vLen < 1e-7) {
      return { x: 0, y: 0, z: 0 };
    }
    const thetaDeg = 2 * Math.atan2(vLen, w) * RAD_TO_DEG;
    return {
      x: thetaDeg * (x / vLen),
      y: thetaDeg * (y / vLen),
      z: thetaDeg * (z / vLen)
    };
  }

  function computeRelativeLocalAngles(calibEuler, currEuler) {
    const r0 = eulerToRotationMatrix(calibEuler.alpha, calibEuler.beta, calibEuler.gamma);
    const rCurr = eulerToRotationMatrix(currEuler.alpha, currEuler.beta, currEuler.gamma);
    const rRel = multiply3x3(transpose3x3(r0), rCurr);
    return matrixToLocalAxisAnglesDeg(rRel);
  }

  function resolverEjePorOrientacion(orientacion, plano, ladoCorporal) {
    const sideSign = ladoCorporal === 'izquierdo' ? -1 : 1;
    const ori = ORIENTACIONES_SENSOR[orientacion] ? orientacion : 'vertical-anterior';

    if (ori === 'vertical-lateral') {
      if (plano === 'sagital') return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
      if (plano === 'frontal') return { eje: 'x', signo: sideSign, etiqueta: `Pitch X (${sideSign > 0 ? '+' : '-'})` };
      return { eje: 'y', signo: sideSign, etiqueta: `Eje largo Y (${sideSign > 0 ? '+' : '-'})` };
    }
    if (ori === 'vertical-invertido') {
      if (plano === 'sagital') return { eje: 'x', signo: -1, etiqueta: 'Pitch X (-)' };
      if (plano === 'frontal') return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
      return { eje: 'y', signo: -sideSign, etiqueta: `Eje largo Y (${-sideSign > 0 ? '+' : '-'})` };
    }
    if (ori === 'horizontal-banda') {
      if (plano === 'axial') return { eje: 'x', signo: 1, etiqueta: 'Eje tronco X (+)' };
      if (plano === 'sagital') return { eje: 'y', signo: 1, etiqueta: 'Eje largo Y (+)' };
      return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
    }
    if (ori === 'plano-empeine') {
      if (plano === 'sagital') return { eje: 'x', signo: 1, etiqueta: 'Pitch X (+)' };
      if (plano === 'frontal') return { eje: 'y', signo: sideSign, etiqueta: `Roll Y (${sideSign > 0 ? '+' : '-'})` };
      return { eje: 'z', signo: sideSign, etiqueta: `Yaw Z (${sideSign > 0 ? '+' : '-'})` };
    }
    // Por defecto: vertical-anterior
    if (plano === 'sagital') return { eje: 'x', signo: 1, etiqueta: 'Pitch X (+)' };
    if (plano === 'frontal') return { eje: 'z', signo: sideSign, etiqueta: `Z pantalla (${sideSign > 0 ? '+' : '-'})` };
    return { eje: 'y', signo: sideSign, etiqueta: `Eje largo Y (${sideSign > 0 ? '+' : '-'})` };
  }

  function calcularValorCanal(localAngles, chCfg, orientacion, ladoCorporal, invertirPolaridad) {
    const plano = chCfg.plano || 'sagital';
    const map = resolverEjePorOrientacion(orientacion, plano, ladoCorporal);
    const pol = invertirPolaridad ? -1 : 1;
    const rawDelta = (localAngles[map.eje] || 0) * map.signo * pol;
    const scale = typeof chCfg.escalaImu === 'number' ? chCfg.escalaImu : 1;
    const neutro = typeof chCfg.neutro === 'number' ? chCfg.neutro : 0;

    let valor;
    if (chCfg.min >= 0 && neutro === 0) {
      valor = Math.abs(rawDelta) * scale;
    } else {
      valor = neutro + rawDelta * scale;
    }

    const clamped = Math.max(chCfg.min, Math.min(chCfg.max, Math.round(valor)));
    return { valor: clamped, etiquetaEje: map.etiqueta };
  }

  function mapearIMUPorColocacion(params) {
    const localAngles = params.localAngles || { x: 0, y: 0, z: 0 };
    const canales = params.canales || [];
    const orientacion = params.orientacion || 'vertical-anterior';
    const ladoCorporal = params.ladoCorporal || 'derecho';
    const invertirPolaridad = Boolean(params.invertirPolaridad);

    const valores = [];
    const etiquetas = [];

    for (let i = 0; i < canales.length; i++) {
      const ch = canales[i];
      const res = calcularValorCanal(localAngles, ch, orientacion, ladoCorporal, invertirPolaridad);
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
    matrixToLocalAxisAnglesDeg: matrixToLocalAxisAnglesDeg,
    computeRelativeLocalAngles: computeRelativeLocalAngles,
    resolverEjePorOrientacion: resolverEjePorOrientacion,
    mapearIMUPorColocacion: mapearIMUPorColocacion
  };

  root.KinemaSensorMapping = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
