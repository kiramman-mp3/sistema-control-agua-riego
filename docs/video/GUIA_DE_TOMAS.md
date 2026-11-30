# Guía de tomas de la serie de capacitación

Para la persona que **graba la pantalla**. Dice qué preparar antes de cada video, en qué orden hacer los clics y qué cuidar. Lo que se dice está en la [narración](narracion/00-LEEME.md); el detalle de cada escena, en el [guion maestro](../GUION_VIDEO_CAPACITACION.md).

## 0. Preparación general (una sola vez)

### Ambiente

- Grabar en el **ambiente de pruebas** (`pruebas.juntalajones.com`) o en un sistema local con datos de prueba (`npm --prefix backend run db:seed`). **Nunca en producción**: aparecerían cédulas, nombres y deudas reales.
- Antes de grabar, confirmar que el ambiente tiene publicados los cambios de la rama `feature/textos-y-comprobante-multas`:
  - Pago anual: la vista previa dice «sin recargo hasta el 31 de marzo».
  - Cobrar: aparece **Comprobante bancario \*** también en la pestaña **Multas y otros**.
  - Mi cuenta: dice «transferencia o depósito bancario».
  - Inicio de sesión → «¿Olvidó su contraseña?»: menciona el WhatsApp y el horario.
  - La noticia de ejemplo del carrusel habla del 31 de marzo (no del 31 de diciembre).
- Las cuentas de prueba se leen de la salida del `seed` (cédulas de Tesorero, Administrador y Usuario) o las crea el equipo técnico. **No escribir contraseñas en este archivo.**

### Cuentas necesarias

| Cuenta | Para qué videos | Qué debe tener |
|---|---|---|
| **Usuario** con deudas | 1 (opcional), 2 | Al menos un lote, el agua del año pendiente, una multa pendiente, un recibo con respaldo y una cuota «Pagada antes del sistema» |
| **Administrador** | 3, 4, 6 | Rol Administrador (sin finanzas) |
| **Tesorero** | 3 (parte), 5 | Rol Tesorero |
| **Usuario nuevo sin registrar** | 3 y 5 | Una cédula válida que no esté en el padrón (para el alta en vivo) |

### Pantalla y sonido

- Resolución 1920 × 1080, 16:9. Navegador al **110 %** de zoom. Sin marcadores, sin pestañas extra, sin notificaciones.
- Cursor **grande** y un círculo amarillo al pasar sobre lo que se nombra. Un segundo de pausa antes de cada clic.
- Grabar cada escena **por separado** (clips de 20 a 90 segundos). Facilita corregir una escena sin repetir el video.
- En los videos 1 y 2, grabar además una pasada en **vista de teléfono** (ancho 390 px) o con un celular real.
- Dejar 2 segundos de pantalla quieta al inicio y al final de cada clip: son las pausas de la narración.
- Subtítulos: letra grande, máximo dos líneas, blanco con borde negro (se ven bien proyectados y en el celular).

## 1. Video 1 — Portal público

**Sesión:** cerrada (ventana de incógnito).

**Preparar**

- Al menos 3 noticias publicadas y 2 eventos próximos (una asamblea y una minga).
- Turnos cargados en los **tres sectores** (Patate Viejo, La Merced, San Javier). Que un sector tenga un día sin turnos, para mostrar el aviso.
- Una asamblea pasada con acta firmada (para mostrar «Inicie sesión para ver el acta firmada»).

**Orden de clics**

1. Inicio → recorrer de arriba hacia abajo sin detenerse en el texto largo.
2. Botón sol/luna: pulsar, esperar, pulsar de nuevo.
3. Carrusel de noticias → abrir una → volver.
4. Próximas mingas y asambleas.
5. Quiénes somos → Órganos de Dirección → Contacto y atención (detenerse en el horario).
6. Sectores y Distribución de Agua → «Ver cronograma de riego» del sector con día vacío.
7. En la ventana: cambiar de sector → «Planilla» ↔ «Tarjetas» → pulsar un día vacío (se ve el aviso) → «Toda la semana» → «Imprimir» (cerrar la vista de impresión) → cerrar con la X.
8. Comunicaciones → «Asambleas» → filtros → «Limpiar filtros» → convocatoria en PDF (cerrar) → «Ver asambleas pasadas».
9. Noticias → «Todas las noticias» → buscar una palabra → etiqueta → fechas.
10. Pie de página → «Aviso de privacidad».
11. Vista de teléfono: abrir el menú de tres rayitas.

**Cuidar:** que no aparezca el mensaje del 31 de diciembre en ninguna noticia. No resaltar el recordatorio de «acudir a la compuerta»; que se vea de paso.

## 2. Video 2 — Mi cuenta

**Sesión:** cerrada al empezar.

**Preparar**

- La cuenta de Usuario con una **contraseña temporal** (para mostrar el cambio de contraseña). Si ya la cambió, pedir al equipo técnico que genere otra.
- Que la cuenta tenga: agua anual pendiente con **recargo** (hoy es posterior al 31 de marzo), una multa, recibos con y sin respaldo, y una cuota «Pagada antes del sistema».
- Un segundo usuario **sin deudas** (para mostrar «Está al día», opcional, 5 segundos).

**Orden de clics**

1. «Iniciar Sesión» → cédula → contraseña → ojito (mostrar y ocultar) → «Recordar mi sesión» → «Ingresar al Sistema».
2. Cambio de contraseña: escribir una corta (mostrar el error) y luego una válida → «Cambiar Contraseña».
3. Cerrar sesión y volver al login → «¿Olvidó su contraseña?» → leer el aviso → «Entendido».
4. Entrar de nuevo → Mi cuenta: tarjeta superior → estado → total → Obligaciones pendientes (acercar la nota del recargo) → Comprobantes (Imprimir, PDF, Respaldo) → Historial.
5. «Puntos de Pago Autorizados»: dejar la cuenta bancaria **6 segundos** en pantalla.
6. «Ver mis lotes» → Ver en Google Maps (cerrar la pestaña) → Turnos de riego.
7. «Cerrar Sesión».

**Cuidar:** no leer en voz alta el número de cuenta ni de cédula. Mostrar el error de bloqueo **solo con texto en pantalla**; no intentar 5 veces la contraseña en el ambiente.

## 3. Video 3 — Usuarios, lotes y turnos

**Sesión:** Administrador (y Tesorero solo en la escena 3.2, si se quiere mostrar las tarjetas de dinero).

**Preparar**

- Un usuario de prueba **sin lotes, sin deudas y sin sectores a su cargo** (para mostrar la papelera y «Ver eliminados» / «Restaurar»).
- Un usuario bloqueado (5 intentos fallidos desde el ambiente de pruebas) para mostrar «Desbloquear». Si no se puede, grabar solo el aviso con una captura.
- Un lote **disponible** (sin dueño) y un lote **con dueño** que tenga una cuota pendiente.
- Una cédula válida sin registrar para el alta.
- En Turnos: un sector sin representante, y un horario que se cruce con otro del mismo sector (para mostrar el error).

**Orden de clics**

1. Entrar → menú lateral → reducir a ancho de teléfono → botón «Más» → volver.
2. Resumen: botón actualizar → Acciones rápidas (entrar a una y volver) → Resumen operativo → Próximos eventos.
3. Padrón: buscar por cédula → filtros → «Limpiar filtros» → columnas.
4. «Nuevo usuario»: cédula, nombres, apellidos → opcionales → «Generar cuenta de acceso» → roles → «Guardar» → **dejar 5 s la contraseña temporal** → cerrar.
5. «Editar» del mismo usuario: Estado, Cuenta de acceso web, «Restablecer contraseña» (sin guardar).
6. Aviso de cuentas bloqueadas → «Desbloquear».
7. Papelera del usuario de prueba → leer el aviso → «Eliminar» → «Ver eliminados» → «Restaurar».
8. «Asignar lote» → Disponibles / Con propietario / Todos → elegir un lote disponible → relación → «Asignar lote». Repetir con un lote con dueño para mostrar el aviso de deuda → «Transferir lote».
9. Catastro de lotes → «Nuevo lote» → Sector → «Sugerir» → superficie (ver las hectáreas) → clic en el mapa → referencia → «Guardar lote» → «Ver ficha» (mostrar «Editar lote» y «Eliminar lote», sin eliminar).
10. Turnos de agua: tarjetas de sector → «Designar» → elegir → Tabla ↔ Calendario semanal → filtros → «Nuevo turno» → horario cruzado (error) → horario válido → guardar → editar/eliminar (cancelar la confirmación) → abrir el portal y mostrar el turno nuevo.

**Cuidar:** no mostrar datos de usuarios reales. Al restablecer contraseña, cancelar si el usuario es una cuenta que se usará en otro video.

## 4. Video 4 — Asambleas y mingas

**Sesión:** Administrador.

**Preparar**

- Una asamblea **ya realizada** con asistencia, acta y documentos para mostrar el resultado final.
- Para el flujo en vivo: se crea una asamblea nueva. Para «Finalizar» hace falta que **haya llegado la fecha y hora del evento** y que toda la asistencia esté registrada; usar una asamblea creada con fecha de hoy y hora pasada, o la ya preparada.
- Tarifa de multa de asamblea y de minga cargadas.
- WhatsApp: mostrar «Convocar por WhatsApp» solo si el servicio está conectado; si no, mostrar el aviso de «servicio no disponible» (también es útil).

**Orden de clics**

1. Convocatorias → Asambleas → «Nueva asamblea» → tipo → título, fecha, hora, lugar → sector → «Añadir punto» ×2 → casilla de multa → «Guardar convocatoria».
2. Tarjeta: estados → «Programar» → «Marcar convocada» → «Convocatoria en PDF → Generar PDF» → «Convocar por WhatsApp» → «Subir firmado» → «Ver».
3. «Tomar asistencia»: contadores → «Presente» / «Ausente» / «Justificado» + «Adjuntar archivo» → «Todos presentes» → filtro «Pendientes» → «Guardar asistencia».
4. «Acta»: puntos → «Añadir tema nuevo» → «Guardar acta» → «Generar PDF» → «Subir firmado» → «Ver firmada».
5. «Finalizar»: leer la confirmación → confirmar. Mostrar que aparecen las multas (opcional: ir a Cobrar con la cuenta de Tesorero).
6. Otra asamblea de prueba → «Cancelar asamblea» → confirmación (cancelar el diálogo o aceptar si es de prueba).
7. Mingas → «Nueva minga» → campos → casilla de multa → tarjeta → lista de asistencia → «Registrar asistencia» → «Marcar visibles presentes» → «Finalizar minga».

**Cuidar:** «Finalizar» y «Cancelar» no se deshacen; hacerlos solo en eventos de prueba.

## 5. Video 5 — Tesorería

**Sesión:** Tesorero.

**Preparar**

- Un usuario con agua anual pendiente **con recargo**, y otro con multas de varios meses y años.
- Un archivo de comprobante a mano (`imagen.png` o un PDF de prueba, ver `e2e/fixtures/`) y una factura de prueba para el egreso.
- Un pago recién registrado para **anular** (pago de prueba, no uno que se use en otro video).
- Un año sin emitir para mostrar la vista previa del pago anual, y, si se puede, un lote **sin superficie** (para el aviso y «Completar superficie»).
- Datos para el histórico en papel: un usuario con lotes, sin deudas cargadas.

**Orden de clics**

1. Menú → Finanzas (tres apartados).
2. Cobros y pagos → Cobrar: tarjetas → buscar usuario (2 letras) → pestaña **Agua anual** → marcar cuota (mostrar el recargo) → «Transferencia» / «Depósito» → número de referencia → **intentar registrar sin comprobante** (botón bloqueado y mensaje) → adjuntar comprobante → «Registrar pago» → confirmar → «Descargar PDF» → «Seguir cobrando a este usuario».
3. Pestaña **Multas y otros**: árbol por año y mes → «Seleccionar todas» → mostrar que también pide comprobante (dejar el botón bloqueado 3 s) → adjuntar → registrar.
4. Egresos: total y filtros → «Registrar egreso» → campos → **intentar guardar sin evidencia** (error) → adjuntar → guardar → columna «Evidencia» («Ver» y «Adjuntar»).
5. Caja previa: total → «Registrar valor» (cancelar o guardar uno de prueba) → «Anular» (mostrar el motivo).
6. Tarifas y pago anual → Tarifas: tarjetas → «Cambiar tarifa» (leer el aviso) → historial.
7. Pago anual: año → valor por hectárea vacío → vista previa → «Ver cuota de cada lote» → aviso de lotes sin superficie → «Completar superficie» → «Emitir» → confirmar (el texto debe decir «sin recargo hasta el 31 de marzo»).
8. Historial financiero → Recibos: filtros → imprimir/descargar → «Subir comprobante bancario» → «Anular pago» con motivo.
9. Ingresos y egresos: abrir un año y un mes.
10. Deudores: total → tarjetas → detalle de un usuario → «Imprimir» (cerrar) → «Descargar PDF».
11. Padrón → «Histórico» → buscar usuario → las tres pestañas → «Quedará pendiente» → «Guardar».

**Cuidar:** no mostrar cuentas bancarias reales de personas. Un egreso mal registrado **no se puede anular desde la pantalla**: si se equivoca al grabar, no usar ese egreso en el video y avisar al equipo técnico.

## 6. Video 6 — Noticias, gestión interna y WhatsApp

**Sesión:** Administrador.

**Preparar**

- Una imagen horizontal (16:9) JPG o PNG para la noticia.
- Registros de auditoría con varios tipos de acción (ya los deja el uso de los videos anteriores).
- Para WhatsApp: un **teléfono de prueba** con WhatsApp y un grupo de prueba. **No usar el teléfono real de la Junta.** Grabar el escaneo del código QR por separado (cámara externa o capturador del celular).
- Si no hay servicio de WhatsApp en el ambiente de pruebas, grabar el panel mostrando el estado «Servicio de WhatsApp no disponible».

**Orden de clics**

1. Noticias → lista → «Nueva noticia» → título, etiquetas, descripción corta, descripción larga → imagen → «Publicar noticia» → abrir el portal y mostrar el carrusel → volver y mostrar «Editar» y «Eliminar» (sin eliminar).
2. Gestión interna → Auditoría: filtros → alerta de seguridad.
3. Inventario → «Registrar bien» → mostrar el valor total.
4. Plan anual → «Nuevo plan» → «Actividad» → «Editar» → estado «Cumplida».
5. «WhatsApp Web» → «Conectar WhatsApp» → código QR → (grabación del teléfono) → «WhatsApp conectado» → elegir el grupo → «Usar este grupo» → «Desvincular».
6. Pantalla final con el logotipo y el contacto: atención sábados de 08:00 a 12:00, Complejo PROMACERO (sector La Merced), 098 355 3457, juntalajones@gmail.com.

## 7. Después de grabar

- Revisar cada clip: que no aparezcan cédulas ni nombres reales, ni notificaciones del sistema operativo.
- Probar **una escena** con la voz sintética antes de generar todo: nombres, siglas y números (ver la tabla de pronunciación en la [narración](narracion/00-LEEME.md)).
- Ajustar el tiempo de la voz al clip (no al revés): si el clip es corto, agregar pausas; si es largo, cortar espera en pantalla.
- Revisar los subtítulos con alguien de la Junta antes de publicar.
- Las **capturas** de `docs/assets/` ya se renovaron el 2026-11-30 con la versión actual; sirven de referencia visual de cómo debe verse cada pantalla al grabar.
