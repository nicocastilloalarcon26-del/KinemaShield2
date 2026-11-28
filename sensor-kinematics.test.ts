import test from 'node:test';
import assert from 'node:assert/strict';
import './sensor-kinematics.js';

const ks = (globalThis as any).KinemaSensorMapping;

test('eulerToRotationMatrix produces valid orthonormal rotation matrix including beta=90', () => {
  const cases = [
    [0, 0, 0],
    [35, 90, 0],
    [142, 65, -28],
    [275, -85, 44]
  ];
  for (const [a, b, g] of cases) {
    const r = ks.eulerToRotationMatrix(a, b, g);
    const rt = ks.transpose3x3(r);
    const prod = ks.multiply3x3(rt, r);
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        assert.ok(Math.abs(prod[i][j] - (i === j ? 1 : 0)) < 1e-6, `Expected identity at [${i}][${j}]`);
      }
    }
  }
});

test('computeRelativeLocalAngles avoids gimbal lock when upright vertical (beta=90) and bending backward/forward', () => {
  const r0 = { alpha: 120, beta: 90, gamma: 0 };
  const rBent = { alpha: 120, beta: 30, gamma: 0 };
  const rel = ks.computeRelativeLocalAngles(r0, rBent);
  assert.ok(Math.abs(Math.abs(rel.x) - 60) < 0.2, `Expected ~60deg pitch around local X, got ${rel.x}`);
  assert.ok(Math.abs(rel.y) < 0.2);
  assert.ok(Math.abs(rel.z) < 0.2);
});

test('vertical-anterior vs vertical-lateral maps sagittal flexion to X vs Z cleanly', () => {
  const canals = [
    { id: 'flexion', plano: 'sagital', min: -10, max: 145, neutro: 0 },
    { id: 'valgo', plano: 'frontal', min: 0, max: 25, neutro: 0 }
  ];

  // Vertical anterior: sagittal flexion is local X
  const resAnt = ks.mapearIMUPorColocacion({
    localAngles: { x: 58, y: 2, z: 6 },
    canales: canals,
    orientacion: 'vertical-anterior',
    ladoCorporal: 'derecho',
    invertirPolaridad: false
  });
  assert.deepEqual(resAnt.valores, [58, 6]);

  // Vertical lateral: sagittal flexion is local Z, frontal valgo is local X
  const resLat = ks.mapearIMUPorColocacion({
    localAngles: { x: 7, y: 1, z: 62 },
    canales: canals,
    orientacion: 'vertical-lateral',
    ladoCorporal: 'derecho',
    invertirPolaridad: false
  });
  assert.deepEqual(resLat.valores, [62, 7]);
});

test('vertical-invertido flips sagittal pitch polarity automatically', () => {
  const canals = [
    { id: 'flexion', plano: 'sagital', min: -10, max: 145, neutro: 0 },
    { id: 'valgo', plano: 'frontal', min: 0, max: 25, neutro: 0 }
  ];
  const resInv = ks.mapearIMUPorColocacion({
    localAngles: { x: -50, y: 0, z: 5 },
    canales: canals,
    orientacion: 'vertical-invertido',
    ladoCorporal: 'derecho',
    invertirPolaridad: false
  });
  assert.deepEqual(resInv.valores, [50, 5]);
});

test('beisbol.codo prioritizes frontal valgo as primary and sagittal flexion as secondary', () => {
  const canals = [
    { id: 'valgo', plano: 'frontal', min: 0, max: 30, neutro: 0 },
    { id: 'flexion', plano: 'sagital', min: -10, max: 130, neutro: 0 }
  ];
  const res = ks.mapearIMUPorColocacion({
    localAngles: { x: 92, y: 0, z: 9 },
    canales: canals,
    orientacion: 'vertical-anterior',
    ladoCorporal: 'derecho',
    invertirPolaridad: false
  });
  assert.deepEqual(res.valores, [9, 92]);
});

test('horizontal-banda maps axial trunk roll (natacion compuesto) to local X and handles neutro=90', () => {
  const canals = [
    { id: 'rolidoTronco', plano: 'axial', min: 5, max: 60, neutro: 0 },
    { id: 'flexCodo', plano: 'sagital', min: 50, max: 135, neutro: 90 },
    { id: 'elevHombro', plano: 'frontal', min: 60, max: 185, neutro: 140 }
  ];
  const res = ks.mapearIMUPorColocacion({
    localAngles: { x: 40, y: 8, z: 5 },
    canales: canals,
    orientacion: 'horizontal-banda',
    ladoCorporal: 'derecho',
    invertirPolaridad: false
  });
  assert.deepEqual(res.valores, [40, 98, 145]);
});

test('all 20 sport/joint and compound mounting profiles exist with single contact point and 0° posture', () => {
  const sports = ['general', 'beisbol', 'futbol', 'natacion'];
  const joints = ['hombro', 'codo', 'rodilla', 'tobillo'];
  for (const s of sports) {
    for (const j of joints) {
      const p = ks.obtenerPerfilMontaje(s, 'individual', j);
      assert.ok(p && p.segmento && p.indicacion && p.orientacion && p.posturaCero, `Missing mount profile for ${s}.${j}`);
      assert.ok(ks.ORIENTACIONES_SENSOR[p.orientacion], `Invalid orientacion ${p.orientacion} for ${s}.${j}`);
      assert.ok(!p.segmento.includes('Punto 1:') && !p.segmento.includes('Punto 2:'), `Unexpected dual-point label in ${s}.${j}`);
      assert.ok(p.posturaCero.includes('0°'), `Expected 0° zero posture in ${s}.${j}`);
    }
    const pc = ks.obtenerPerfilMontaje(s, 'compuesto', 'rodilla');
    assert.ok(pc && pc.segmento && pc.indicacion && pc.orientacion && pc.posturaCero, `Missing compound mount for ${s}`);
    assert.ok(!pc.segmento.includes('Punto 1:') && !pc.segmento.includes('Punto 2:'), `Unexpected dual-point label in ${s}.compuesto`);
    assert.ok(pc.posturaCero.includes('0°'), `Expected 0° zero posture in ${s}.compuesto`);
  }
  assert.equal(ks.obtenerPerfilMontaje('general', 'individual', 'rodilla').orientacion, 'auto-universal');
  assert.equal(ks.obtenerPerfilMontaje('general', 'individual', 'hombro').orientacion, 'auto-universal');
});

test('computeRelativeLocalAngles is strictly invariant to horizontal central-axis rotation alpha (0-360 deg)', () => {
  const headings = [0, 45, 90, 135, 180, 270, 359];

  // Upright vertical neutral (beta=90, gamma=0) -> rotating around central axis only
  const r0 = { alpha: 15, beta: 90, gamma: 0 };
  for (const alpha of headings) {
    const rel = ks.computeRelativeLocalAngles(r0, { alpha, beta: 90, gamma: 0 });
    assert.ok(Math.abs(rel.x) < 1e-6 && Math.abs(rel.y) < 1e-6 && Math.abs(rel.z) < 1e-6 && Math.abs(rel.total) < 1e-6,
      `Turning horizontally to alpha=${alpha} must produce 0° delta`);
  }

  // Bent posture (beta=32, gamma=18) -> rotating horizontally must keep x, y, z, total identical
  const baseBent = ks.computeRelativeLocalAngles(r0, { alpha: 0, beta: 32, gamma: 18 });
  for (const alpha of headings) {
    const rel = ks.computeRelativeLocalAngles(r0, { alpha, beta: 32, gamma: 18 });
    assert.ok(Math.abs(rel.x - baseBent.x) < 1e-6);
    assert.ok(Math.abs(rel.y - baseBent.y) < 1e-6);
    assert.ok(Math.abs(rel.z - baseBent.z) < 1e-6);
    assert.ok(Math.abs(rel.total - baseBent.total) < 1e-6);
  }

  // Flat posture (beta=0, gamma=0) -> rotating horizontally (camera forward vs camera toward you) must stay 0°
  const flat0 = { alpha: 10, beta: 0, gamma: 0 };
  for (const alpha of headings) {
    const rel = ks.computeRelativeLocalAngles(flat0, { alpha, beta: 0, gamma: 0 });
    assert.ok(Math.abs(rel.total) < 1e-6, `Flat horizontal turn alpha=${alpha} must produce 0° delta`);
  }
});

test('camera pointing forward vs pointing toward person both yield positive flexion and live valgo', () => {
  const kneeChannels = [
    { id: 'flexion', plano: 'sagital', min: -10, max: 145, valorInicial: 58, neutro: 0 },
    { id: 'valgo', plano: 'frontal', min: 0, max: 25, valorInicial: 4, neutro: 0 }
  ];

  const cameraFront = ks.mapearIMUPorColocacion({
    localAngles: { x: 58, y: 0, z: 5 },
    canales: kneeChannels,
    orientacion: 'vertical-anterior',
    ladoCorporal: 'derecho',
    invertirPolaridad: false
  });
  const cameraTowardPerson = ks.mapearIMUPorColocacion({
    localAngles: { x: -58, y: 0, z: -5 },
    canales: kneeChannels,
    orientacion: 'vertical-anterior',
    ladoCorporal: 'derecho',
    invertirPolaridad: false
  });

  assert.deepEqual(cameraFront.valores, [58, 5]);
  assert.deepEqual(cameraTowardPerson.valores, [58, 5]);
});

test('auto-universal measures identical flexion and real perpendicular valgo from ANY sensor placement', () => {
  const kneeChannels = [
    { id: 'flexion', plano: 'sagital', min: -10, max: 145, valorInicial: 58, neutro: 0 },
    { id: 'valgo', plano: 'frontal', min: 0, max: 25, valorInicial: 4, neutro: 0 }
  ];

  // Test 5 completely different physical placements: front (X), side (Z), horizontal band (Y), 45-deg diagonal (X+Z), upside-down (-X)
  const placements = [
    { lock: { x: 15, y: 0, z: 0, total: 15 }, bend: { x: 58, y: 0, z: 0, total: 58 }, valgoBend: { x: 58, y: 0, z: 11, total: 59.03 } },
    { lock: { x: 0, y: 0, z: 15, total: 15 }, bend: { x: 0, y: 0, z: 58, total: 58 }, valgoBend: { x: 11, y: 0, z: 58, total: 59.03 } },
    { lock: { x: 0, y: 15, z: 0, total: 15 }, bend: { x: 0, y: 58, z: 0, total: 58 }, valgoBend: { x: 11, y: 58, z: 0, total: 59.03 } },
    { lock: { x: 10.6, y: 0, z: 10.6, total: 15 }, bend: { x: 41.01, y: 0, z: 41.01, total: 58 }, valgoBend: { x: 41.01 - 7.778, y: 0, z: 41.01 + 7.778, total: 59.03 } },
    { lock: { x: -15, y: 0, z: 0, total: 15 }, bend: { x: -58, y: 0, z: 0, total: 58 }, valgoBend: { x: -58, y: 0, z: 11, total: 59.03 } }
  ];

  for (const p of placements) {
    let axis = ks.actualizarAutoEje(null, { x: 5, y: 0, z: 0, total: 5 });
    assert.equal(axis, null); // below 12° lock threshold
    axis = ks.actualizarAutoEje(axis, p.lock);
    assert.ok(axis !== null);

    const cleanRes = ks.mapearIMUPorColocacion({
      localAngles: p.bend,
      canales: kneeChannels,
      orientacion: 'auto-universal',
      autoAxis: axis
    });
    assert.deepEqual(cleanRes.valores, [58, 0]);

    const valgoRes = ks.mapearIMUPorColocacion({
      localAngles: p.valgoBend,
      canales: kneeChannels,
      orientacion: 'auto-universal',
      autoAxis: axis
    });
    assert.deepEqual(valgoRes.valores, [58, 11]);
  }

  // Check beisbol.codo (frontal primary, sagital secondary) & natacion.codo (neutro=90)
  const baseballElbow = [
    { id: 'valgo', plano: 'frontal', min: 0, max: 30, valorInicial: 9, neutro: 0 },
    { id: 'flexion', plano: 'sagital', min: -10, max: 130, valorInicial: 92, neutro: 0 }
  ];
  const ebAxis = ks.actualizarAutoEje(null, { x: 0, y: 15, z: 15, total: 21.2 });
  const ebRes = ks.mapearIMUPorColocacion({
    localAngles: { x: 0, y: 63.64, z: 63.64, total: 90 },
    canales: baseballElbow,
    orientacion: 'auto-universal',
    autoAxis: ebAxis
  });
  assert.deepEqual(ebRes.valores, [0, 90]);
});



