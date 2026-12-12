# Punto 24 | Gestión Inteligente

[Demo comercial publicada](https://gi-punto24-demo.nicolas-gimenez38.workers.dev)

Simulador autónomo sin credenciales ni acceso a las bases del POS. Usar solo datos ficticios. Un visitante por perfil de navegador, una pestaña. Reiniciar antes de una visita nueva si se comparte equipo. No hay cobros reales ni emisión fiscal. El selector de turno sirve para la simulación y no constituye autenticación.

## Recorrido de presentación

1. En Caja elegí Cola clásica y sumá las papas sugeridas. Pausá y retomá el ticket. Cobrá $3.750 con $2.000 en efectivo y el resto en débito.
2. Revisá el importe en Arqueo y anulá en Tickets. El saldo vuelve al valor anterior.
3. Activá la sugerencia de Energizante desde GI Intelligence y probá el código 7790001000040 seguido de Enter. Aceptá el alfajor, ingresá $5.000 y verificá $950 de vuelto.
4. En Indicadores revisá el margen, las franjas y los 12 meses. En Inventario descargá la lista de compras. Evaluá un descuento por vencimiento.
5. Cerrá caja con $54.050 si seguiste exactamente los pasos. Reiniciá el escenario.

## Compilación y pruebas

Desde este directorio con Node 22 ejecutá `node build.cjs` para generar Punto24-Demo.html y worker.js. Usá `node --test gi.test.cjs` para el motor y `node punto.cjs` con Chrome y playwright-core 1.56.1 disponibles. El segundo acepta una URL de prueba opcional y reinicia su contexto. Para desplegar el Worker separado desde este directorio usá el Wrangler del proyecto con `npx wrangler deploy --config wrangler.jsonc`. El archivo de la raíz pertenece al servicio anterior.

## Evidencia y límites

El 12/12/2026 pasaron cinco pruebas del motor y el recorrido de Chrome local a 1440, 390 y 320 px. Se observó la carga del enlace publicado en navegador. No se probó teléfono físico, lector físico, impresora ni aceptación por comerciante. Estado apto para mostrar con datos ficticios. La validación final del catálogo requiere probar el regreso a la web central, dispositivo físico y usuario del rubro.

El módulo gi-intelligence.cjs consume tickets vigentes con líneas id, p (precio en centavos), c (costo al vender), q (cantidad), antigüedad en días, hora, turno y pagos. No tiene acceso a red, DOM o almacenamiento. Los cálculos agregan datos sintéticos y ventas de sesión. Hay 300 códigos ficticios con 36 fotografías generadas por IA reutilizadas por familia. El histórico se genera al cargar, con 730 días para comparar años. Las combinaciones predefinidas tienen afinidades simuladas. Se exige una muestra mínima y frecuencia relativa mayor al 120 % de la base. No hay evidencia causal. El pronóstico promedia los cuatro días homólogos previos y evalúa el error ponderado en 28 días. No consume tokens. Las consultas son predefinidas.

La versión de producción requerirá validar permisos, precios, pagos y stock en servidor, incluir costos históricos y lotes y especificar pagos combinados. Este simulador no reemplaza los contratos del POS ni modifica su esquema.