# KinemaShield — Consola Biomecánica Deportiva y Prototipado HIL

Consola interactiva de monitoreo cinemático en tiempo real, enlace de sensores del smartphone (`DeviceOrientation` / `DeviceMotion`) con respuesta háptica en piel (`navigator.vibrate`, latencia ≤ 120 ms) y especificaciones de diseño estanco IP68.

## Características principales

- **Modos deportivos**: General, Béisbol, Fútbol y Natación IP68.
- **Análisis dual**:
  - **Individual por articulación**: Hombro, Codo, Rodilla y Tobillo.
  - **Compuesto / En conjunto**: Evaluación multi-articular acoplada.
- **Simulacro Automático (General)**: Simulación continua de movimiento humano a través de zona Verde (funcional), Amarilla (fatiga) y Roja (sobrecarga), con disparo háptico automático en sobrecarga.
- **Enlace HIL y sensores móviles**: Compatibilidad con simulador manual en PC o lectura IMU en vivo desde smartphone con calibración en cero anatómico (`0°`).
- **Osciloscopio y reporte KPI**: Visualización vectorial SVG, osciloscopio cinemático en tiempo real, captura de series y exportación a CSV.

## Estructura del proyecto

- `public/index.html` — Aplicación web completa (interfaz, visualización SVG/Canvas, lógica biomecánica y motor háptico).
- `server.js` — Servidor Express estático en el puerto `3000`.
- `package.json` — Configuración y scripts de Node.js.

## Ejecución local

```bash
npm install
npm start
```

La aplicación queda disponible en `http://localhost:3000`.
