# Guía de Usuario

**Sistema Integrado de Gestión — Junta de Agua y Riego La Jones (Patate)**

- Versión del sistema: `v1.7.5` (comprobante bancario obligatorio al cobrar multas, textos alineados con las reglas de la Junta, sin horario de atención y cada página nueva se abre desde arriba)
- Fecha de la guía: 29 de noviembre de 2026
- Destinatarios: socios y socias de la Junta, y la directiva

---

## Contenido

1. Información general
2. Objetivo y alcance de esta guía
3. Requisitos para usar el sistema
4. Acceso al sistema e inicio de sesión
5. La pantalla y la navegación
6. Portal público
7. Instrucciones para socios y socias (rol Usuario)
8. Instrucciones para la directiva (rol Administrador)
9. Formularios y validaciones
10. Mensajes del sistema
11. Solución de problemas frecuentes
12. Preguntas frecuentes
13. Recomendaciones de uso
14. Glosario
15. Limitaciones conocidas

---

## 1. Información general

El sistema es la plataforma web de la Junta de Agua y Riego La Jones. Reúne en un solo lugar:

- el padrón de socios y el catastro de lotes (terrenos) con su ubicación en el mapa;
- los turnos semanales de riego;
- las asambleas y mingas: convocatorias, asistencia, actas y multas por ausencia;
- el cobro del pago anual de agua (por hectárea) y de las multas, con recibos;
- los egresos, el inventario, el plan anual y las noticias de la Junta.

Hay tres formas de usarlo:

| Quién | Qué ve |
|---|---|
| Cualquier persona, sin iniciar sesión | El portal público: inicio, cronograma de turnos, comunicaciones y noticias |
| Socio o socia con cuenta (**Usuario**) | Además, "Mi cuenta": sus deudas, sus pagos y sus lotes |
| Directiva (**Administrador**) | Además, el panel de **Gestión** para administrar todo el sistema |

## 2. Objetivo y alcance de esta guía

Esta guía explica, paso a paso, cómo usar cada función que el sistema tiene hoy. Solo describe lo que existe y se comprobó; lo que no tiene pantalla se indica en la sección 15 y en [`OBSERVACIONES.md`](OBSERVACIONES.md).

Las imágenes son capturas reales del sistema tomadas con **datos de prueba**: los nombres, cédulas y montos son ficticios.

## 3. Requisitos para usar el sistema

- Un computador, tableta o teléfono con conexión a internet.
- Un navegador actualizado (Chrome, Edge, Firefox o Safari).
- Para entrar a "Mi cuenta" o al panel de Gestión: una **cuenta** creada por la directiva y su **cédula** y **contraseña**.

## 4. Acceso al sistema e inicio de sesión

### Entrar al sistema

**Objetivo:** ingresar con su cuenta.

**Permisos necesarios:** tener cuenta (Usuario o Administrador).

**Procedimiento:**

1. Abra la dirección del sistema en su navegador.
2. Pulse **Iniciar Sesión**, arriba a la derecha.
3. En **Cédula**, escriba su número de cédula (10 dígitos, sin espacios ni guiones).
4. En **Contraseña**, escriba su contraseña. El ícono del ojo la muestra u oculta.
5. Deje marcado **Recordar mi sesión** si usa su propio equipo; desmárquelo en un equipo compartido.
6. Pulse **Ingresar al Sistema**.

**Resultado:** la directiva entra al panel de **Gestión**; los socios, a **Mi cuenta**.

![Pantalla de inicio de sesión](assets/04-inicio-de-sesion.png)

**Consideraciones:**

- Se ingresa solo con la cédula: no existen nombres de usuario. Si escribe otra cosa, el sistema pide "Ingrese su número de cédula de 10 dígitos".
- Si escribe mal la contraseña, el mensaje es siempre el mismo: "Credenciales incorrectas o la cuenta no está habilitada o se encuentra bloqueada temporalmente."
- Tras **5 intentos fallidos en 15 minutos**, la cuenta queda bloqueada **15 minutos desde ese equipo o red**. Desde otra red puede seguir entrando. La directiva puede desbloquearla antes (sección 8.2).
- "Recordar mi sesión" mantiene la sesión abierta hasta 8 horas aunque cierre el navegador.

### Primer ingreso: cambiar la contraseña temporal

**Objetivo:** reemplazar la contraseña temporal que le entregó la directiva.

**Procedimiento:**

1. Ingrese con su cédula y la contraseña temporal.
2. El sistema muestra el formulario de cambio. Escriba la contraseña nueva dos veces.
3. Pulse **Cambiar Contraseña**.

**Resultado:** el mensaje "Contraseña actualizada. Redirigiendo..." y la entrada a su pantalla.

**Consideraciones:** la contraseña nueva debe tener **al menos 10 caracteres**, combinar **letras y números**, no contener su cédula y no ser demasiado común (por ejemplo, "Junta2026" o "password123" se rechazan). Con **Cancelar y salir** vuelve al inicio sin cambiarla.

### ¿Olvidó su contraseña?

El botón **¿Olvidó su contraseña?** explica el procedimiento: escriba por WhatsApp a la directiva de la Junta (098 355 3457) para avisar. La directiva le entrega una contraseña temporal. La Junta no tiene horario de atención: puede escribir cualquier día.

![Aviso de ¿Olvidó su contraseña?](assets/05-olvido-contrasena.png)

### Cerrar sesión

Pulse **Cerrar Sesión**, arriba a la derecha. La sesión se cierra en ese equipo **y en todos los demás** donde estuviera abierta.

## 5. La pantalla y la navegación

- **Barra superior:** logotipo (vuelve al inicio), **Inicio**, **Comunicaciones**, y según el rol **Mi cuenta** o **Gestión**. A la derecha, el botón del sol o la luna cambia entre modo claro y oscuro, y el botón de sesión.
- **Panel de Gestión (directiva):** un menú lateral con **Resumen general**, **Gestión de Usuarios**, **Convocatorias**, **Turnos de agua**; el grupo **Finanzas** (**Cobros y pagos**, **Tarifas y pago anual**, **Historial financiero**); el grupo **Directiva** (**Gestión interna**, **Noticias**); y **WhatsApp Web**. Debajo, el indicador "Sistema en línea".
- **Pestañas:** varias secciones tienen pestañas, por ejemplo **Padrón** y **Catastro de lotes**, o **Cobrar** y **Egresos**.
- **Avisos:** las confirmaciones aparecen en una notificación en la esquina superior derecha que se cierra sola.
- **Teléfono:** en pantallas pequeñas el menú se abre con el botón de las tres líneas y las tablas se muestran como tarjetas.

![Panel de Gestión: Resumen general](assets/10-resumen.png)

## 6. Portal público

### Página de inicio

Presenta a la Junta: quiénes somos, misión, sectores, directiva, contacto, las últimas noticias en un carrusel y las próximas mingas y asambleas.

![Página de inicio](assets/01-inicio.png)

### Consultar el cronograma de turnos de riego

1. En la página de inicio, pulse **Ver cronograma de riego**.
2. Elija el sector y, si quiere, el día.
3. Cambie entre **Tarjetas** y la planilla.
4. Para imprimir, use **Imprimir** (arriba a la derecha de la ventana). La planilla y las tarjetas se adaptan al teléfono sin necesidad de deslizar hacia los lados.

El cronograma público muestra el horario de cada turno y a quién se le entrega el agua: **todo el sector**. **No** muestra nombres ni cédulas de personas. Cada tarjeta recuerda acudir 15 minutos antes a la compuerta para recibir el agua a tiempo. Una fila de días permite ver **Toda la semana** o un solo día; los días sin turnos se ven atenuados y, si elige uno, el sistema indica qué días sí recibe agua el sector.

![Cronograma de turnos de riego por sector](assets/06-cronograma-riego.png)

### Comunicaciones (asambleas y mingas)

1. Pulse **Comunicaciones** en la barra superior.
2. Elija la pestaña **Asambleas** o **Mingas**.
3. Filtre por **Todas**, **Ordinarias** o **Extraordinarias**, y por **Sector**.
4. En cada evento puede abrir la convocatoria oficial en PDF.
5. **Ver Acta Firmada** abre el acta escaneada; para verla debe haber iniciado sesión.

![Comunicaciones](assets/02-comunicaciones.png)

### Noticias

En **Todas las noticias** puede buscar por texto, filtrar por etiqueta y por fechas de publicación, y abrir cada noticia.

![Archivo de noticias](assets/03-noticias.png)

### Aviso de privacidad

El enlace **Aviso de privacidad** (pie de página y pantalla de ingreso) explica qué datos personales trata la Junta y para qué.

## 7. Instrucciones para socios y socias (rol Usuario)

### Consultar mis deudas y pagos

**Objetivo:** saber cuánto debe y qué pagó.

**Procedimiento:**

1. Inicie sesión. El sistema abre **Mi cuenta**.
2. Arriba ve su nombre, cédula, lotes y el **Total que debe pagar**, con el estado **VALORES PENDIENTES** o **AL DÍA EN PAGOS**.
3. En **Obligaciones Pendientes** ve cada valor: pago anual de agua por lote y multas.
4. En **Comprobantes de Pago Realizados** ve sus recibos; puede **imprimirlos**, **descargarlos en PDF** y, si la directiva adjuntó la transferencia o el depósito, descargar el **Respaldo**.
5. En **Historial de Cuentas Pagadas** ve lo que ya canceló.

![Mi cuenta](assets/40-mi-cuenta.png)

**Consideraciones:** los pagos se reciben **por transferencia o depósito bancario**, nunca en efectivo. La sección **Puntos de Pago Autorizados** muestra la cuenta de la Junta e indica que el comprobante se envía por WhatsApp a la directiva (098 355 3457). La directiva registra el pago; si ya pagó y aún aparece pendiente, envíe el comprobante por WhatsApp a la directiva.

### Ver mis lotes y turnos

1. En **Mi cuenta**, pulse **Ver mis lotes**.
2. Cada lote muestra su código, sector, ubicación en el mapa, superficie, referencia y los **turnos de riego de su sector**.
3. **Ver en Google Maps** abre la ubicación en Google Maps.

![Mis lotes](assets/41-mis-lotes.png)

## 8. Instrucciones para la directiva (rol Administrador)

### 8.1 Resumen general

Muestra lo recaudado y lo pendiente, los egresos y el saldo de caja; **Acciones rápidas** (Registrar cobro, Registrar egreso, Registrar usuario, Turnos de agua, Convocar asamblea, Convocar minga); el resumen operativo y los próximos eventos.

### 8.2 Gestión de Usuarios: padrón

![Padrón de usuarios](assets/11-padron.png)

#### Buscar usuarios

Escriba cédula o nombre en el buscador; filtre por sector y por estado (**Activos**, **Inactivos**). **Limpiar filtros** quita los filtros. Cada fila muestra el nombre con la cédula y el teléfono debajo, el sector, los lotes y la columna **Agua al año** (hectáreas y valor anual según la tarifa vigente). Las acciones —editar, asignar lote, histórico y eliminar— quedan siempre visibles a la derecha de la fila, sin deslizar la tabla. El botón de la papelera junto a los filtros abre **Ver eliminados**.

#### Registrar el histórico en papel (solo tesorería)

Para pasar al sistema lo que cada usuario debía según los registros en papel, pulse **Histórico** en el Padrón (o el ícono de libro de su fila) y busque al usuario por cédula o nombre. Con la persona y sus lotes ya registrados, el formulario tiene tres pestañas; cada una muestra lo que suma y abajo siempre se ve el total que **quedará pendiente**:

1. **Agua del año:** por cada lote marque **Debe** (queda pendiente, calculada por hectáreas × valor por hectárea) o **Ya pagó** (pagada en papel: sin recibo ni ingreso en caja).
2. **Años anteriores:** escriba un solo valor acumulado para el agua, las multas de asambleas y las multas de mingas.
3. **Multas del año:** anótelas mes a mes, para asambleas y para mingas.
4. Pulse **Guardar**. Puede volver a abrirlo para corregir: un campo vacío no cambia nada y un `0` quita lo pendiente. Lo que ya se cobró en caja no se modifica.

![Registrar el histórico en papel](assets/32-historico-papel.png)

En caja, lo anterior al año en curso aparece junto como **Años anteriores**. El dinero que ya estaba en caja se registra aparte en **Cobros y pagos → Caja previa**.

#### Registrar un usuario

**Objetivo:** agregar un socio o socia al padrón y, si se desea, darle acceso.

**Procedimiento:**

1. Vaya a **Gestión de Usuarios → Padrón** y pulse **Nuevo usuario**.
2. Complete **Cédula**, **Nombres** y **Apellidos** (obligatorios) y, si los tiene, fecha de nacimiento, celular, teléfono convencional, correo y dirección.
3. Para que pueda entrar al sistema, marque **Generar cuenta de acceso para este usuario** y elija el rol: **Usuario** (consulta su propia información), **Administrador** (directiva, sin acceso a las finanzas) o **Tesorero** (directiva con acceso exclusivo a las finanzas).
4. Pulse **Guardar**.

**Resultado:** el usuario aparece en el padrón. Si creó la cuenta, el sistema muestra **una sola vez** la contraseña temporal: entréguela a la persona en mano.

![Registrar usuario](assets/12-nuevo-usuario.png)

**Consideraciones:** la cédula debe ser ecuatoriana válida y no repetida; la persona debe ser mayor de 18 años si indica la fecha; el celular empieza con 09 y tiene 10 dígitos; el teléfono fijo tiene 9 dígitos (ej. 032870112).

#### Editar, inactivar, crear cuenta o restablecer la contraseña

1. En el padrón, pulse el ícono de editar del usuario.
2. Cambie los datos y el **Estado** (Activo o Inactivo).
3. En **Cuenta de acceso web** puede **Crear cuenta**, cambiar el rol o el estado de la cuenta, o **Restablecer contraseña** (genera una temporal nueva y cierra las sesiones abiertas de esa persona).
4. Pulse **Guardar**.

**Consideraciones:** no puede inactivarse ni cambiar su propia cuenta, ni dejar a la Junta sin administradores activos. Una persona con historial no se elimina: se inactiva.

#### Eliminar un usuario (y restaurarlo)

1. En el padrón, pulse el ícono de la papelera de la fila del usuario.
2. Lea el aviso y pulse **Eliminar**.

**Resultado:** si el usuario no tenía historial (por ejemplo, uno creado en pruebas), se borra para siempre con su cuenta. Si ya tenía movimientos, **no se borra**: queda **oculto** del padrón y su historial se conserva. El aviso en pantalla dice cuál de las dos cosas pasó.

**Consideraciones:**
- Para ocultar a un usuario con historial no debe tener **lotes** (transfiéralos antes a otra persona), **sectores a su cargo** (designe otro representante) ni **deudas pendientes** (cóbrelas o anúlelas). Si falta algo, el sistema lo rechaza y dice qué.
- No se puede eliminar el propio registro ni al último administrador.
- Para ver a los ocultos pulse **Ver eliminados** y use **Restaurar**: el usuario vuelve al padrón activo con todo su historial. Mientras esté oculto no puede iniciar sesión.
- La cédula de un usuario oculto sigue ocupada: al registrarla de nuevo el sistema indica que debe restaurarlo.
- Todo queda en la auditoría.

#### Desbloquear una cuenta

Si alguien quedó bloqueado por intentos fallidos, el padrón muestra un aviso con las cuentas bloqueadas. Pulse **Desbloquear** junto a la persona: podrá entrar de inmediato sin cambiar su contraseña.

#### Asignar o transferir un lote

1. En el padrón, pulse el ícono **Asignar lote** de la fila del usuario (o abra sus lotes y pulse **Asignar otro lote**).
2. Elija qué lotes ver con los botones de arriba de la lista: **Disponibles** (sin dueño, es lo que aparece al abrir), **Con propietario** (para transferir un lote por venta o herencia) o **Todos**. Cada botón muestra cuántos lotes tiene.
3. Busque el lote por código o sector y elija la relación (**Propietario titular** o **Representante**).
4. Pulse **Asignar lote** o, si ya tenía dueño, **Transferir lote**.

**Consideraciones:** cada lote tiene un solo titular. Al transferir, el sistema muestra antes la deuda de agua del lote: **las cuotas pendientes pasan al nuevo titular**; lo ya pagado queda en el historial del anterior.

### 8.3 Gestión de Usuarios: catastro de lotes

![Catastro de lotes](assets/13-catastro.png)

#### Registrar o editar un lote

1. Vaya a **Gestión de Usuarios → Catastro de lotes** y pulse **Nuevo lote** (o el ícono de editar).
2. Elija el **Sector**.
3. En **Código interno** pulse **Sugerir** o escriba uno con tres letras, guion y de tres a ocho dígitos (ej. `LJA-001`).
4. Escriba la **Superficie (m²)**; el sistema calcula las hectáreas.
5. Haga clic en el mapa para marcar la ubicación aproximada; puede indicar el margen de error, una referencia y observaciones.
6. Pulse **Guardar lote**.

![Nuevo lote](assets/14-nuevo-lote.png)

**Consideraciones:** la superficie es obligatoria porque el agua se cobra por hectárea. Si corrige la superficie de un lote con una cuota de agua pendiente, la cuota se recalcula; las ya pagadas no cambian. **Ver ficha** muestra el titular, la ubicación y la referencia.

#### Eliminar un lote registrado por error

1. En el catastro (o en los lotes de un usuario), pulse **Ver ficha** del lote.
2. Pulse **Eliminar lote** y confirme.

**Consideraciones:** solo se puede si el lote no tiene cuotas anuales de agua, pagadas o pendientes; si las tiene, el sistema lo rechaza y hay que corregir los datos con **Editar lote**. Al eliminarlo se pierde el vínculo con su titular. No se puede deshacer y queda en la auditoría.

### 8.4 Convocatorias: asambleas y mingas

![Asambleas](assets/15-asambleas.png)

#### Crear una asamblea

1. Vaya a **Convocatorias → Asambleas** y pulse **Nueva asamblea**.
2. Elija el tipo: **Ordinaria** o **Extraordinaria**.
3. Complete **Título o asunto**, **Fecha de la sesión**, **Hora de inicio** y **Lugar**; opcionalmente el **Sector convocado** (sin sector se convoca a todos).
4. Agregue los puntos del orden del día con **Añadir punto**.
5. Deje marcada **Generar multa automática por inasistencia no justificada** si corresponde; el valor sale de la tarifa vigente.
6. Pulse **Guardar convocatoria**.

![Nueva asamblea](assets/16-nueva-asamblea.png)

**Consideraciones:** la fecha no puede ser anterior a hoy.

#### Convocar

En la tarjeta de la asamblea:

- **Programar** y **Marcar convocada** cambian su estado.
- **Convocatoria en PDF** genera el documento para imprimir.
- **Convocar por WhatsApp** publica la convocatoria en el grupo de la Junta (requiere WhatsApp vinculado, sección 8.10). Solo se envía una vez por evento.

#### Registrar la asistencia

1. En la tarjeta, abra la asistencia.
2. Marque a cada persona como **Presente**, **Ausente** o **Justificado**; puede **Adjuntar archivo** como justificativo. **Todos presentes** y **Todos ausentes** marcan a todos.
3. Pulse **Guardar asistencia**.

#### Redactar el acta y subir los documentos firmados

1. Pulse **Acta**: registre por cada punto la deliberación y la resolución; con **Tema nuevo / punto extraordinario** agrega temas.
2. Pulse **Guardar acta** y **Generar PDF**.
3. En **Documentos firmados** use **Subir firmado** para la convocatoria, el acta y la lista de asistencia escaneadas (PDF, JPG o PNG, hasta 10 MB), y **Ver** para abrirlos.

#### Finalizar

**Finalizar** cierra la asamblea y **genera las multas** de quienes quedaron **Ausentes** (no a los justificados). Antes debe estar registrada la asistencia de todos y haber llegado la fecha y hora del evento. Si no se realizará, use **Cancelar asamblea**: no genera multas.

#### Mingas

**Convocatorias → Mingas** funciona igual: **Nueva minga** (actividad, trabajo a realizar, fecha, hora, lugar de encuentro, sector y si aplica multa), convocatoria, asistencia (**Marcar visibles presentes**), documentos, **Finalizar minga** o **Cancelar minga**.

![Mingas](assets/17-mingas.png)

### 8.5 Turnos de agua

![Turnos de agua](assets/18-turnos.png)

#### Crear un turno

Los turnos son **por sector**: el agua llega al sector por un mismo canal y la recibe su **representante** en nombre de todos los usuarios del sector.

1. Vaya a **Turnos de agua** y pulse **Nuevo turno**.
2. Elija el **Sector**, el **Día**, la hora de **Inicio** y de **Fin**, y observaciones si hace falta.
3. Pulse **Guardar turno**.

**Consideraciones:** el sistema rechaza un horario que se cruce con otro turno del mismo sector. Un turno que cruza la medianoche puede durar como máximo 12 horas.

#### Designar al representante de un sector

En la parte superior de **Turnos de agua** hay una tarjeta por sector con su representante. Pulse **Designar** (o **Cambiar**), busque al usuario por nombre o cédula, elíjalo y pulse **Designar**. **Quitar representante** deja el sector sin él. El representante debe ser un usuario activo.

#### Consultar, editar y eliminar

Use **Tabla** o **Calendario semanal**, filtre por sector, día o texto, y use los íconos para ver, editar o eliminar (pide confirmación).

![Calendario semanal](assets/19-turnos-calendario.png)

### 8.6 Finanzas: cobrar y registrar egresos

**Permisos necesarios:** solo el **Tesorero**. Los administradores que no son tesoreros no ven el grupo **Finanzas** ni los datos de cobros y pagos. Si no hay ningún tesorero activo, un administrador puede designar al primero desde **Gestión de Usuarios**; después solo el tesorero gestiona esa cuenta.

#### Cobrar a un usuario

**Objetivo:** registrar el pago del agua anual o de multas.

**Procedimiento:**

1. Vaya a **Cobros y pagos → Cobrar** (o **Registrar cobro** en el Resumen).
2. Busque al usuario por apellido, nombre o cédula (al menos 2 caracteres) y elíjalo.
3. Elija la pestaña **Agua anual** o **Multas y otros** y marque las obligaciones a pagar.
4. En **Caja**, elija la forma de pago (**Transferencia** o **Depósito**), escriba el **Número de referencia** de la transacción y **adjunte el comprobante bancario** (PDF, JPG o PNG, hasta 10 MB). Sin la referencia o sin el comprobante, el botón **Registrar pago** queda bloqueado y el sistema indica qué falta; la observación es opcional.
5. Pulse **Registrar pago** y confirme.

**Resultado:** el recibo (`REC-…` o `REC-AGUA-…`) con **Descargar PDF**; puede **Seguir cobrando a este usuario** o **Cobrar a otro usuario**.

![Cobrar](assets/20-cobrar.png)

**Consideraciones:** la caja **no acepta efectivo**; cada pago necesita la referencia bancaria y el comprobante del banco, tanto en el agua anual como en las multas. Un pago equivocado se anula desde el historial (sección 8.8).

#### Registrar un egreso

1. Vaya a **Cobros y pagos → Egresos** y pulse **Registrar egreso**.
2. Complete **Fecha**, **Valor (USD)** y **Concepto**; opcionalmente proveedor, RUC o cédula, número de factura y descripción.
3. Adjunte la **evidencia** (factura, imagen o PDF de hasta 10 MB): es obligatoria, sin ella el egreso no se guarda.
4. Pulse guardar.

La lista muestra una columna **Evidencia** para ver el archivo. Los egresos anteriores que no la tienen pueden **Adjuntar** una después.

#### Caja previa al sistema

Si la Junta ya tenía dinero en caja antes de usar el sistema (por ejemplo lo recaudado en papel durante el año), anótelo en **Cobros y pagos → Caja previa → Registrar valor** con la fecha, el valor y una descripción. Se suma al saldo de caja y al historial, pero **no crea recibos ni pagos**. Un registro equivocado se anula con motivo.

![Caja previa al sistema](assets/30-caja-previa.png)

![Egresos](assets/21-egresos.png)

### 8.7 Finanzas: tarifas y pago anual de agua

#### Registrar o cambiar una tarifa

1. Vaya a **Tarifas y pago anual → Tarifas**.
2. Pulse **Nueva tarifa** o **Cambiar tarifa** en el concepto (pago anual de agua **por hectárea**, multa por inasistencia a asamblea, multa por inasistencia a minga).
3. Escriba el valor y la fecha desde la que rige; pulse guardar.

**Resultado:** la tarifa anterior se cierra el día previo; el historial queda en la tabla del concepto.

![Tarifas](assets/22-tarifas.png)

#### Emitir el pago anual de agua

1. Vaya a **Tarifas y pago anual → Pago anual** y elija el año.
2. Opcionalmente escriba un **Valor por hectárea**; si no, se usa la tarifa vigente al 1 de enero de ese año.
3. Revise la vista previa: cuántas obligaciones se emitirán, las hectáreas y el total.
4. Pulse emitir y confirme.

**Resultado:** cada lote activo con titular recibe su cuota del año (valor por hectárea × hectáreas del lote), con vencimiento el 31 de marzo.

**Recargo del 10%:** hasta el 31 de marzo del año de la cuota se cobra el valor base. Desde el 1 de abril se suma un recargo único del 10% (no crece por mes), calculado al momento del pago según su fecha. Las cuotas de años anteriores siempre lo llevan. El recibo y Mi cuenta muestran el valor base y el recargo por separado.

![Pago anual de agua](assets/23-pago-anual.png)

**Consideraciones:**

- Si algún lote no tiene superficie, no se emite nada y aparece la lista; pulse **Completar superficie** para corregirlos ahí mismo.
- Si aparece el aviso de lotes con **superficie provisional de demostración (1 ha)**, corríjalos en el catastro antes de emitir.
- Si no hay tarifa por hectárea vigente, regístrela en **Tarifas** o escriba el valor.
- Emitir es seguro de repetir: las cuotas ya emitidas de ese año se respetan.

### 8.8 Historial financiero

#### Recibos

En **Historial financiero → Recibos** filtre por fechas, estado (**Vigentes**, **Anulados**), tipo (**Pago anual de agua**, **Multas y otros**) y texto. En cada recibo puede:

- imprimirlo o descargarlo;
- **Subir comprobante bancario** (PDF, JPG o PNG, hasta 10 MB) de la transferencia o el depósito;
- **Anular pago** indicando el motivo: las obligaciones vuelven a quedar pendientes. Si el lote cambió de dueño, la cuota de agua reabierta pasa al titular actual.

![Recibos](assets/24-recibos.png)

#### Ingresos y egresos

**Historial financiero → Ingresos y egresos** muestra, por año, los movimientos de la Junta.

![Ingresos y egresos](assets/25-ingresos-egresos.png)

#### Deudores

**Historial financiero → Deudores** (solo tesorería) resume cuánto se debe de agua y de multas de asambleas y mingas, y detalla por usuario: el año en curso desglosado (el agua por lote con su recargo; las multas mes a mes) y los años anteriores en un solo valor. Permite buscar, filtrar por concepto, **Imprimir** y **Descargar PDF**. El panel de Resumen enlaza a este reporte.

![Deudores del agua y de las multas](assets/31-deudores.png)

### 8.9 Gestión interna, noticias y seguridad de la cuenta

#### Auditoría

**Gestión interna → Auditoría** lista quién hizo cada cambio, cuándo, desde qué dirección y con qué detalle (cobros, anulaciones, altas, cambios de cuenta, inicios de sesión, alertas de seguridad). Filtre por **Desde**, **Hasta**, **Acción** y **Entidad**.

![Auditoría](assets/26-auditoria.png)

#### Inventario

**Gestión interna → Inventario**: **Registrar bien** (nombre, código, descripción, cantidad, valor, estado y ubicación) y **Editar**.

![Inventario](assets/27-inventario.png)

#### Plan anual

**Gestión interna → Plan anual**: **Nuevo plan** (año y descripción), **Actividad** para agregar actividades con fechas, y **Editar** para actualizar su estado.

![Plan anual](assets/28-plan-anual.png)

#### Noticias

**Noticias**: **Nueva noticia** (título, resumen, texto, imagen JPG o PNG y etiquetas), editar o eliminar (pide confirmación; no se puede deshacer). Las cinco más recientes aparecen en el carrusel del inicio.

![Noticias](assets/29-noticias-admin.png)

### 8.10 WhatsApp Web

1. Pulse **WhatsApp Web** en el menú lateral.
2. Pulse **Conectar WhatsApp** y escanee el código QR con el teléfono de la Junta (WhatsApp → Dispositivos vinculados).
3. Elija el **Grupo de convocatorias** y pulse **Usar este grupo**.
4. **Desvincular** cierra la sesión de WhatsApp en el sistema.

Si el servicio de WhatsApp no está instalado o se detuvo, el panel lo indica y el resto del sistema sigue funcionando.

![Panel de WhatsApp Web](assets/33-whatsapp.png)

## 9. Formularios y validaciones

- Los campos obligatorios llevan un asterisco rojo (`*`); los opcionales dicen "(Opcional)".
- Si falta un dato o está mal escrito, el campo se marca y el sistema explica qué corregir antes de enviar. El servidor vuelve a validar todo.
- Principales reglas:

| Dato | Regla |
|---|---|
| Cédula | Ecuatoriana válida, 10 dígitos, no repetida |
| Contraseña | Mínimo 10 caracteres, letras y números, sin la cédula, no común |
| Celular | 10 dígitos, empieza con 09 |
| Teléfono fijo | 9 dígitos, ej. 032870112 |
| Edad | Mayor de 18 años si se indica la fecha de nacimiento |
| Código de lote | Tres letras, guion y de tres a ocho dígitos (`LJA-001`) |
| Superficie | Obligatoria, en m² |
| Importes | Mayores que cero, máximo dos decimales |
| Archivos | PDF, JPG o PNG, hasta 10 MB (imágenes de noticias: JPG o PNG) |
| Pagos | Solo Transferencia o Depósito, con número de referencia y comprobante bancario (PDF, JPG o PNG, hasta 10 MB) |

## 10. Mensajes del sistema

| Mensaje | Qué significa |
|---|---|
| "Credenciales incorrectas o la cuenta no está habilitada o se encuentra bloqueada temporalmente." | Cédula o contraseña incorrectas, cuenta inactiva o bloqueada por intentos |
| "La sesión expiró o no es válida. Inicie sesión nuevamente." | Pasaron más de 8 horas o se cerró la sesión desde otro equipo |
| "El código no es válido o ya se usó…" | Código de verificación incorrecto, vencido o repetido |
| "La solicitud no se pudo verificar. Recargue la página e intente de nuevo." | La página quedó desactualizada; recárguela |
| "No posee permisos suficientes para esta operación." | La acción es solo para la directiva |
| "Sin conexión" o "error del servidor" | Problema de red o del servidor; intente de nuevo con **Reintentar** |
| "No se puede generar el cobro anual porque existen lotes sin su superficie." | Complete la superficie de los lotes listados |

Las confirmaciones (por ejemplo, "Noticia publicada.") aparecen en la esquina superior derecha. Las acciones que no se pueden deshacer (cancelar una asamblea, anular un pago, eliminar una noticia o un turno) piden confirmación antes.

## 11. Solución de problemas frecuentes

| Problema | Qué hacer |
|---|---|
| No puedo entrar y la contraseña es correcta | Espere 15 minutos o pida a la directiva que desbloquee la cuenta |
| Olvidé la contraseña | Escriba por WhatsApp a la directiva; le dará una temporal |
| El código de verificación no funciona | Revise que la hora del teléfono sea automática; use el código nuevo o un código de recuperación |
| Perdí el teléfono de la verificación | Use un código de recuperación; si no los tiene, pida ayuda técnica |
| Pagué y sigue apareciendo pendiente | La directiva debe registrar el pago; envíe el comprobante por WhatsApp |
| El mapa no carga | Revise la conexión a internet |
| Una pantalla muestra **Reintentar** | Hubo un problema de conexión; pulse el botón |
| Tras una actualización me pide iniciar sesión | Es normal: ingrese otra vez |

## 12. Preguntas frecuentes

**¿Puedo pagar en efectivo?** No. Se paga por transferencia o depósito bancario en la cuenta que aparece en Mi cuenta; luego entregue o envíe el comprobante a la Junta y la directiva registra el pago con el número de referencia.

**¿Cómo se calcula el pago anual de agua?** Valor por hectárea de la tarifa vigente × hectáreas de cada lote (m² ÷ 10.000), redondeado al centavo.

**¿Qué pasa si vendo mi lote?** Al transferirlo, las cuotas de agua pendientes del lote pasan al nuevo titular; lo ya pagado queda en su historial.

**¿Cuándo se genera una multa?** Al finalizar una asamblea o minga, a quien quedó **Ausente** sin justificación, si el evento genera multa.

**¿Puedo ver el acta de una asamblea?** Sí, en **Comunicaciones → Ver Acta Firmada**, con sesión iniciada.

**¿Por qué me cerró la sesión en todos mis equipos?** "Cerrar Sesión" cierra todas las sesiones de la cuenta, por seguridad.

## 13. Recomendaciones de uso

- No comparta su contraseña; en equipos compartidos, desmarque "Recordar mi sesión" y cierre la sesión al terminar.
- La directiva debe mantener **al menos dos administradores** activos y usar contraseñas largas que no comparta.
- Registre la superficie real de cada lote antes de emitir el pago anual.
- Revise la auditoría periódicamente, en especial las alertas de intentos de ingreso.
- Adjunte el comprobante bancario de cada pago para tener respaldo.

## 14. Glosario

| Término | Significado |
|---|---|
| Padrón | Lista de socios y socias de la Junta |
| Catastro | Registro de los lotes (terrenos) con su ubicación y superficie |
| Lote | Terreno con un código, un sector y un titular |
| Titular | Persona dueña (o representante) de un lote |
| Obligación | Valor que una persona debe pagar (cuota de agua o multa) |
| Pago anual de agua | Cuota del año por lote, calculada por hectárea |
| Minga | Trabajo comunitario convocado por la Junta |
| Asamblea ordinaria / extraordinaria | Sesión periódica / urgente con un orden del día específico |
| Recibo | Comprobante de un pago (`REC-…`, `REC-AGUA-…`) |
| Egreso | Gasto o pago que hace la Junta |
| Tarifa | Valor vigente de un concepto (agua por hectárea, multas) |
| Auditoría | Registro de quién hizo cada cambio y cuándo |

## 15. Limitaciones conocidas

- Algunas operaciones existen en el servidor pero aún **no tienen pantalla**: crear sectores, anular un egreso y anular o crear una obligación manual. Requieren ayuda técnica (detalle en [`OBSERVACIONES.md`](OBSERVACIONES.md)).
- La recuperación de contraseña la hace la directiva (aviso por WhatsApp a la directiva); no hay recuperación por correo.
- La convocatoria por WhatsApp usa WhatsApp Web (no oficial) y depende del teléfono de la Junta.
- Los mapas necesitan internet.
