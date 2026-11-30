# Observaciones de la documentación funcional

Inconsistencias, limitaciones y puntos no verificados encontrados al preparar la [Guía de Usuario](GUIA_DE_USUARIO.md) de la versión `v1.6.0` (2026-11-19). Complementa el [inventario funcional](INVENTARIO_FUNCIONAL.md).

## 1. Funciones que existen en el servidor pero no tienen pantalla

El plan para darles pantalla está en [`auditoria/PLAN_PANTALLAS_SOLO_API.md`](auditoria/PLAN_PANTALLAS_SOLO_API.md) (unas 19 horas).

| Función | Endpoint | Efecto para la directiva |
|---|---|---|
| Crear y editar sectores | `/api/lotes/sectores` | Los sectores vienen cargados; uno nuevo requiere ayuda técnica |
| Anular un egreso | `POST /api/financiero/egresos/:id/anular` | Un egreso registrado por error no se puede anular desde la pantalla |
| Anular una obligación (exoneración) o crear una obligación manual | `/api/financiero/obligaciones`, `/api/financiero/agua-anual/obligaciones/:id/anular` | Las exoneraciones aprobadas en asamblea no tienen pantalla |

La guía no documenta estas funciones como disponibles.

## 2. Inconsistencias encontradas

- **Corregido (2026-11-13):** el ingreso decía "Usuario o Cédula"; ahora dice **Cédula** y solo acepta 10 dígitos (también lo valida el servidor).
- **Corregido (2026-11-30):** la Junta **no tiene horario de atención** ningún día; las consultas son por WhatsApp a la directiva, cualquier día. Se quitó el horario del inicio, el pie de página, el aviso de contraseña olvidada, "Mi cuenta" y el aviso de privacidad. (El 2026-11-13 se había fijado "sábados de 08:00 a 12:00": esa información era errónea.)
- **Corregido (2026-11-13):** "Mi cuenta" ya no ofrece "Recaudación Presencial": indica cómo pagar y cómo enviar el comprobante (desde 2026-11-30, por WhatsApp a la directiva).
- **Corregido (2026-11-29):** la Junta confirmó que se acepta **transferencia y depósito** bancario. "Mi cuenta" decía "solo por transferencia"; ahora dice "transferencia o depósito", igual que la caja.
- **Corregido (2026-11-29):** el **comprobante bancario es obligatorio también en el cobro de multas** (antes solo en el agua anual). Sin comprobante no se registra ningún pago.
- **Corregido (2026-11-29):** la vista previa y la confirmación del Pago anual decían "Vence el 31 de diciembre"; ahora explican la regla real: sin recargo hasta el 31 de marzo y un recargo único del 10 % desde el 1 de abril. La noticia de ejemplo de los datos de prueba se reescribió con la misma regla.
- **Corregido (2026-11-29):** el aviso de "¿Olvidó su contraseña?" ya no dice que la temporal se entrega de forma presencial; indica el WhatsApp y el horario de la Junta.
- **Corregido (2026-11-26):** la cuenta bancaria que muestra "Mi cuenta" ya es la real de la Junta: Cuenta de Ahorros de la Cooperativa de Ahorro y Crédito OSCUS Ltda., N° 004619599711, titular Junta de Agua La Jones, RUC 1891793800001. Está en un solo lugar, `CUENTA_BANCARIA_JUNTA` en `frontend/src/app/pages/inicio/informacion-junta.data.ts`.
- **Corregido (2026-11-30):** al pasar de una página a otra, la nueva se abría con el desplazamiento de la anterior (por ejemplo, al final). Ahora cada página nueva se abre desde arriba; con «atrás» se recupera la posición anterior y los enlaces con ancla siguen llevando a su sección.
- **Corregido (2026-11-30):** en "Mi cuenta", el aviso de obligaciones pendientes mandaba a "consultar en la recaudación de la Junta"; ahora dice que se envíe el comprobante por WhatsApp a la directiva.
- **Corregido (2026-11-30):** todas las capturas de `docs/assets/` se tomaron de nuevo con la versión actual y datos de prueba, y se agregaron las de olvido de contraseña, cronograma, caja previa, deudores, histórico en papel y WhatsApp.
- El encabezado del PDF del cronograma dice "JUNTA ADMINISTRADORA DE AGUA POTABLE Y RIEGO", y el resto del sistema "Junta de Agua y Riego". Conviene unificar el nombre oficial.
- La fecha de nacimiento del formulario de usuario se muestra en el formato del navegador (por ejemplo `mm/dd/yyyy` en un navegador en inglés); el sistema guarda la fecha correcta en cualquier caso.

## 3. Limitaciones conocidas

- La recuperación de contraseña es presencial: la directiva genera una contraseña temporal; no hay recuperación por correo.
- La convocatoria por WhatsApp necesita el servicio de WhatsApp instalado y el teléfono de la Junta vinculado; usa WhatsApp Web, que no es un servicio oficial, y el número podría ser bloqueado (ADR 0001).
- Los mapas usan los mosaicos de OpenStreetMap: necesitan conexión a internet.
- Al actualizar a `v1.3.0` cada persona debe volver a iniciar sesión una vez (la sesión pasó a una cookie segura).
- Al actualizar a `v1.4.0` nadie es tesorero hasta que un administrador designe uno en Gestión de Usuarios, y los sectores no tienen representante hasta que se designe.
- Desde `v1.5.0` el ingreso es solo con cédula y contraseña: la verificación en dos pasos se retiró y la migración `040` borra los secretos y códigos de recuperación guardados.
- Las capturas del padrón y de la ventana de asignar lote se tomaron antes de los botones nuevos (papelera, «Ver eliminados» y el filtro Disponibles / Con propietario / Todos).

## 4. Aspectos que no se pudieron verificar

- **Convocatoria por WhatsApp real:** se probó con el servicio simulado de las pruebas automáticas, no con un teléfono vinculado.
- **Impresión física** del cronograma, comprobantes y actas: se verificó la generación del PDF, no la impresora.
- **Navegadores distintos de Chrome:** la revisión se hizo en Chrome de escritorio y en vista de teléfono (390 px).
- **Datos reales:** las capturas se tomaron con la base de datos de prueba (datos ficticios); los montos y nombres no corresponden a la Junta.
