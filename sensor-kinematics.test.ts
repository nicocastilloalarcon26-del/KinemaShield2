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

test('all 20 sport/joint and compound mounting profiles exist', () => {
  const sports = ['general', 'beisbol', 'futbol', 'natacion'];
  const joints = ['hombro', 'codo', 'rodilla', 'tobillo'];
  for (const s of sports) {
    for (const j of joints) {
      const p = ks.obtenerPerfilMontaje(s, 'individual', j);
      assert.ok(p && p.segmento && p.orientacion && p.posturaCero, `Missing mount profile for ${s}.${j}`);
      assert.ok(ks.ORIENTACIONES_SENSOR[p.orientacion], `Invalid orientacion ${p.orientacion} for ${s}.${j}`);
    }
    const pc = ks.obtenerPerfilMontaje(s, 'compuesto', 'rodilla');
    assert.ok(pc && pc.segmento && pc.orientacion && pc.posturaCero, `Missing compound mount for ${s}`);
  }
});
