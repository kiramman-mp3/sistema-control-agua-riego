# Guion de video de capacitación

**Sistema Integrado de Gestión — Junta de Agua y Riego "La Jones" (Patate)**

Basado en la versión `v1.7.1` del sistema, con los ajustes de la rama `feature/textos-y-comprobante-multas` (revisión del código y de las pantallas, 29 de noviembre de 2026).

Archivos de la serie:

- Este guion maestro (pantalla + narración).
- [`video/narracion/`](video/narracion/): la narración limpia de cada video, lista para la voz sintética.
- [`video/GUIA_DE_TOMAS.md`](video/GUIA_DE_TOMAS.md): qué preparar y qué clics hacer en cada escena.

---

## 1. Cómo está pensado

### A quién le hablamos

| Público | Qué necesita aprender | Videos |
|---|---|---|
| Todos los usuarios y usuarias del agua | Mirar el portal, entrar a su cuenta, saber cuánto deben y cómo pagar, ver sus lotes y turnos | 1 y 2 |
| Directiva (rol **Administrador**) | Registrar usuarios y lotes, programar turnos, convocar asambleas y mingas, noticias, auditoría | 3, 4 y 6 |
| Tesorería (rol **Tesorero**) | Cobrar, registrar egresos, tarifas, pago anual, recibos, deudores | 5 |

Un solo video de 40 minutos no lo ve nadie completo. Se propone una **serie de 6 videos cortos**; cada persona ve solo lo que le toca. Los videos 1 y 2 son para todos y son los más importantes: ahí está la mayoría de la gente.

| N.º | Título | Para quién | Duración |
|---|---|---|---|
| 1 | Conozca el portal de su Junta | Todos | 5 min |
| 2 | Mi cuenta: cuánto debo y cómo pago | Todos | 6 min |
| 3 | Directiva: usuarios, lotes y turnos de riego | Directiva | 10 min |
| 4 | Directiva: asambleas y mingas | Directiva | 9 min |
| 5 | Tesorería: cobros, egresos y pago anual | Tesorero | 12 min |
| 6 | Directiva: noticias, auditoría, inventario, plan anual y WhatsApp | Directiva | 5 min |

### Tono y lenguaje

- Hablar de **"usted"**, con calidez, como el vecino que enseña con paciencia. Frases cortas.
- Hay personas con **poca experiencia** con computador y celular: explicar cosas básicas (el ojito de la contraseña, cómo cerrar una ventana), ir despacio y repetir lo importante.
- Usar las mismas palabras que ve en pantalla: **usuario** y **usuaria** (no "socio" ni "comunero"), **lote**, **turno**, **minga**, **asamblea**, **Mi cuenta**, **Gestión**. No decir "dashboard", "módulo", "login", "backend" ni "base de datos".
- Siempre decir **qué hago** y **para qué sirve**: "Pulse *Nuevo usuario*. Esto sirve para que la persona quede en la lista de la Junta."
- Repetir lo importante dos veces: la primera vez al hacerlo, la segunda en el resumen del final.
- Cada video termina con **"Lo que debe recordar"** (3 ideas) y con a quién acudir si tiene dudas (secretaría, sábados de 08:00 a 12:00).

### Cómo grabar

- Grabar en el **ambiente de pruebas** (`pruebas.juntalajones.com`) con datos ficticios. **No grabar con datos reales** de usuarios (cédulas, nombres, deudas): el video se va a compartir.
- Pantalla a 1920×1080, navegador al 110 % de zoom para que se lea en el celular. Cerrar otras pestañas y notificaciones.
- Mover el ratón despacio y resaltar con un círculo amarillo lo que se nombra. Hacer una pausa de 1 segundo antes de cada clic.
- En los videos 1 y 2 mostrar también la **vista de teléfono** (la mayoría de las personas entrará desde el celular).
- **Voz sintética (IA)**, con subtítulos. La narración limpia está escrita para eso: frases cortas, números y siglas escritos como se leen, y pausas marcadas. Música suave de fondo, muy baja.
- Se verá en el **grupo de WhatsApp**, en **YouTube o la página de la Junta** y **proyectado en asambleas**: formato horizontal 16:9, letras y cursor grandes, subtítulos siempre, y escenas cortas con pausas entre ellas.
- Mostrar el **modo oscuro** una sola vez (video 1), con el botón del sol o la luna.
- Preparar con anticipación: una cuenta de **Usuario** con deudas y pagos, una cuenta de **Administrador**, una cuenta de **Tesorero**, y un usuario nuevo para registrar durante la grabación.

---

## 2. Decisiones acordadas y cambios hechos en la app

Al comparar las pantallas con la documentación aparecieron diferencias. Se acordaron con la directiva y se aplicaron en la rama `feature/textos-y-comprobante-multas` (sin publicar todavía). **Grabar solo después de publicar esos cambios en el ambiente de pruebas.**

| # | Tema | Decisión | Estado |
|---|---|---|---|
| 1 | Vencimiento del pago anual | El pago anual se cancela **sin recargo hasta el 31 de marzo**; desde el 1 de abril se suma un **10 % una sola vez**. La vista previa y la confirmación decían "31 de diciembre" | Texto corregido |
| 2 | Noticia de ejemplo del carrusel | Reescrita con la regla anterior y con pago por transferencia o depósito | Cambiado en los datos de prueba |
| 3 | Comprobante bancario al cobrar | **Obligatorio en el agua anual y en las multas** (antes solo en el agua anual) | Cambiado en pantalla y servidor, con pruebas |
| 4 | Formas de pago | **Transferencia y depósito**. "Mi cuenta" decía "solo por transferencia" | Texto corregido |
| 5 | Aviso de 15 minutos antes | Sigue en el cronograma, pero **el video no lo destaca** | Sin cambio en pantalla |
| 6 | Contraseña olvidada | "Escriba al WhatsApp de la Junta (098 355 3457) para avisar, o acérquese los sábados de 08:00 a 12:00". Se quitó la frase de la entrega en persona | Texto corregido |
| 7 | Funciones sin pantalla | Anular un egreso o una obligación, o crear sectores, no se hace desde la pantalla: el video 5 dice que se pide a soporte | Solo en el video |
| 8 | Contacto | Horario, teléfono y correo **confirmados** | — |
| 9 | Documentos viejos | `GUIA_DE_PRESENTACION.md` está desactualizada (habla de "comuneros" y "turno adicional"); no usarla como fuente. La Guía de usuario ya se actualizó | Guía actualizada |
| 10 | Capturas | Las de `docs/assets/` son de la `v1.6.0` | Pendiente: tomar capturas nuevas al grabar |

---

## 3. Mapa de la aplicación (para tener claro qué se enseña)

```
PORTAL PÚBLICO (sin cuenta)
├─ Inicio ........ noticias, próximas mingas y asambleas, quiénes somos, sectores, directiva, contacto
│                  └─ Ver cronograma de riego (ventana por sector)
├─ Comunicaciones  Asambleas | Mingas  (convocatorias en PDF, actas firmadas con sesión)
├─ Noticias ...... archivo con búsqueda, etiquetas y fechas
└─ Aviso de privacidad

CON CUENTA (rol Usuario)
├─ Mi cuenta ..... cuánto debo, comprobantes, historial, datos para transferir
└─ Mis lotes ..... mapa, superficie, turnos de riego del sector

DIRECTIVA (Administrador / Tesorero)  →  menú lateral "Gestión"
├─ Resumen general
├─ Gestión de Usuarios → Padrón | Catastro de lotes
├─ Convocatorias → Asambleas | Mingas
├─ Turnos de agua
├─ FINANZAS (solo Tesorero)
│   ├─ Cobros y pagos → Cobrar | Egresos | Caja previa
│   ├─ Tarifas y pago anual → Tarifas | Pago anual
│   └─ Historial financiero → Recibos | Ingresos y egresos | Deudores
├─ DIRECTIVA → Gestión interna (Auditoría | Inventario | Plan anual) | Noticias
└─ WhatsApp Web
```

**Roles y lo que ve cada uno**

| | Visitante | Usuario | Administrador | Tesorero |
|---|---|---|---|---|
| Portal público | Sí | Sí | Sí | Sí |
| Mi cuenta y Mis lotes | — | Sí | Sí | Sí |
| Panel de Gestión | — | — | Sí | Sí |
| Grupo **Finanzas** y datos de dinero | — | — | **No** | **Sí** |

---

# VIDEO 1 — Conozca el portal de su Junta

**Duración:** 5 min · **Para:** todos · **Se graba con:** sin iniciar sesión (computador y luego teléfono)

### Escena 1.1 — Bienvenida (0:00 – 0:30)

| En pantalla | Narración |
|---|---|
| Logotipo de la Junta y la página de **Inicio**. Zoom suave al título "Junta de Riego La Jones - Patate". | "Bienvenidos y bienvenidas. Esta es la página de nuestra Junta de Agua y Riego La Jones. Aquí usted puede enterarse de todo lo de la Junta sin pagar nada y sin necesidad de una cuenta. En este video le mostramos, paso a paso, qué hay y cómo usarlo." |

### Escena 1.2 — La barra de arriba (0:30 – 1:00)

| En pantalla | Narración |
|---|---|
| Resaltar con un círculo, en la barra superior: logotipo, **Inicio**, **Comunicaciones**, el botón del **sol/luna** y **Iniciar Sesión**. | "Arriba está el menú. **Inicio** lo trae de vuelta a esta página. **Comunicaciones** tiene las asambleas y mingas. El botoncito del sol o la luna cambia los colores de la pantalla, por si le cansa la vista (pulsar y mostrar el modo oscuro; volver al claro). Y a la derecha, **Iniciar Sesión**, que veremos en el siguiente video." |

### Escena 1.3 — Noticias y próximos eventos (1:00 – 1:50)

| En pantalla | Narración |
|---|---|
| Bajar a las **noticias** (carrusel). Dejar pasar una. Pulsar una noticia y abrir el detalle. Volver. | "Justo debajo está el carrusel de noticias: avisos y comunicados de la directiva. Pulse una noticia para leerla completa." |
| Bajar a **Próximas Mingas y Asambleas**. Resaltar fecha, hora, lugar. | "Más abajo, las **próximas mingas y asambleas**: con la fecha, la hora y el lugar. Si ve su sector aquí, anótelo en su calendario." |

### Escena 1.4 — Quiénes somos, sectores y contacto (1:50 – 2:30)

| En pantalla | Narración |
|---|---|
| Recorrer **Quiénes somos** y **Nuestra misión** (ir rápido). Mostrar **Órganos de Dirección** (presidente, vicepresidente, secretario, tesorera). | "Aquí encuentra quiénes somos, nuestra misión y quiénes forman la directiva." |
| Mostrar **Contacto y atención**: Complejo PROMACERO, sector La Merced; sábados de 08:00 a 12:00; teléfono; correo. | "Y aquí, dónde y cuándo atendemos: **los sábados de ocho de la mañana a doce del día**, en el Complejo PROMACERO, sector La Merced." |

### Escena 1.5 — El cronograma de riego (2:30 – 3:40)

> Esta es la parte que más va a usar la gente. Dedicarle tiempo.

| En pantalla | Narración |
|---|---|
| En **Sectores y Distribución de Agua** se ven los tres sectores: **Patate Viejo**, **La Merced** y **San Javier**. Pulsar **Ver cronograma de riego** en uno. | "Nuestra Junta tiene tres sectores: Patate Viejo, La Merced y San Javier. Debajo de cada uno hay un botón: **Ver cronograma de riego**. Púlselo." |
| Se abre la ventana. Resaltar la fila **Sector:** con los botones de sector; cambiar de sector y volver. | "Se abre el horario de turnos. Arriba puede cambiar de sector con estos botones." |
| Resaltar **Planilla** y **Tarjetas**. Alternar. | "Puede verlo como **planilla**, parecida a la lista de papel, o en **tarjetas**, más grandes y fáciles de leer en el celular." |
| Resaltar la fila de días: **Toda la semana** y los días con un número. Pulsar un día sin turnos y mostrar el aviso con los días que sí tienen. | "Con esta fila de días puede ver solo el día que le interesa. El número le dice cuántos turnos hay ese día. Los días en gris no tienen agua. Si elige uno así, el sistema le muestra qué días sí recibe agua su sector." |
| Acercar a una tarjeta: hora de inicio, hora de fin, "Todo el sector", y el aviso de **15 minutos antes**. | "En cada turno ve a qué hora empieza y a qué hora termina. El agua llega **a todo el sector**, y la recibe quien está designado como representante. Al pie de cada tarjeta verá un recordatorio para acudir a la compuerta unos minutos antes." |
| Pulsar **Imprimir**. Mostrar la vista de impresión. Cerrar la ventana con la X. | "Si la directiva quiere pegar el horario en la cartelera, el botón **Imprimir** lo prepara. Para cerrar, pulse la X." |

### Escena 1.6 — Comunicaciones (3:40 – 4:30)

| En pantalla | Narración |
|---|---|
| Menú **Comunicaciones**. Pestañas **Asambleas** y **Mingas**. | "En **Comunicaciones** están todas las convocatorias. Hay dos pestañas: **Asambleas** y **Mingas**." |
| Usar el filtro **Todas / Ordinarias / Extraordinarias** y el de **Sector**. Pulsar **Limpiar filtros**. | "Puede filtrar por tipo de asamblea y por sector. Si no ve lo suyo, pulse **Limpiar filtros**." |
| Abrir **Ver Convocatoria Oficial (PDF)**. | "Cada evento trae la **convocatoria oficial en PDF**: la puede leer, guardar o imprimir." |
| Pulsar **Ver asambleas pasadas**. Señalar **Ver Acta Firmada** y el mensaje *"Inicie sesión para ver el acta firmada"*. | "También puede ver las asambleas pasadas. El **acta firmada** solo se abre si usted inició sesión: es información de las personas usuarias." |

### Escena 1.7 — Noticias y privacidad; mirada al teléfono (4:30 – 5:00)

| En pantalla | Narración |
|---|---|
| Entrar a **Todas las noticias**. Mostrar buscador, etiquetas, fechas. | "En el archivo de noticias puede buscar por tema, por etiqueta o por fecha." |
| Pasar al pie de página: **Aviso de privacidad**. | "Al pie de la página está el **aviso de privacidad**: explica qué datos personales guarda la Junta y para qué." |
| Reducir la ventana al tamaño del teléfono o usar el celular real. Abrir el menú de tres rayitas. | "Todo esto funciona igual desde el celular. El menú se abre con las tres rayitas." |

**Cierre — "Lo que debe recordar" (5 s por idea, en pantalla con texto)**
1. El portal es público: sin cuenta puede ver noticias, eventos y el cronograma de riego.
2. En **Ver cronograma de riego** encuentra su sector, su día y su hora.
3. Para ver sus deudas necesita iniciar sesión: eso sigue en el siguiente video.

---

# VIDEO 2 — Mi cuenta: cuánto debo y cómo pago

**Duración:** 6 min · **Para:** todos · **Se graba con:** una cuenta de Usuario con deudas y pagos de ejemplo

### Escena 2.1 — Cómo entrar (0:00 – 1:30)

| En pantalla | Narración |
|---|---|
| **Iniciar Sesión** (arriba a la derecha). Aparece la pantalla de ingreso. | "Para ver sus pagos, pulse **Iniciar Sesión**." |
| Resaltar **Cédula**; escribir la de prueba. | "Escriba su **número de cédula**, los diez números, sin espacios ni guiones. No hay nombre de usuario: **su cédula es su usuario**." |
| Resaltar **Contraseña** y el **ojito**. Mostrar y ocultar. | "Escriba su contraseña. Si quiere ver lo que escribió, pulse el ojito." |
| Resaltar **Recordar mi sesión**. | "Si es su propio celular, deje marcado **Recordar mi sesión**. Si está en un computador de otra persona o del cibercafé, **desmárquelo**." |
| Pulsar **Ingresar al Sistema**. | "Pulse **Ingresar al Sistema**." |

### Escena 2.2 — La primera vez: cambiar la contraseña temporal (1:30 – 2:30)

| En pantalla | Narración |
|---|---|
| Aparece el mensaje azul *"Está usando una contraseña temporal…"*. Mostrar los tres campos. | "La **primera vez**, la directiva le entrega una **contraseña temporal**. El sistema le pide cambiarla por una suya. Escriba la nueva **dos veces**." |
| Resaltar el texto de requisitos bajo el campo. Escribir una contraseña corta y mostrar el error; luego una válida. | "Debe tener **al menos diez caracteres**, con **letras y números**. No puede contener su cédula ni ser muy común, como 'Junta2026'. Piense en una frase que usted recuerde." |
| Pulsar **Cambiar Contraseña**. | "Pulse **Cambiar Contraseña**. Listo: ya está dentro." |
| Volver al login con **¿Olvidó su contraseña?** y mostrar el aviso. | "¿Y si se le olvida? Pulse **¿Olvidó su contraseña?**. El aviso le dice qué hacer: **escribir al WhatsApp de la Junta**, cero nueve ocho, tres cinco cinco, tres cuatro cinco siete, para avisar, o **acercarse a la secretaría los sábados de ocho a doce**. La directiva le dará una contraseña temporal." |
| Mostrar (con texto en pantalla) la advertencia de bloqueo. | "Un cuidado: si se equivoca **cinco veces seguidas**, el sistema bloquea el ingreso por **quince minutos**. No es un daño: espere, o pida a la directiva que lo desbloquee." |

### Escena 2.3 — Mi cuenta (2:30 – 4:30)

> Recorrer la pantalla de arriba hacia abajo, resaltando cada bloque.

| En pantalla | Narración |
|---|---|
| Se abre **Mi Cuenta y Estado de Obligaciones**. Resaltar la tarjeta superior: su nombre, la **cédula** y los **lotes** (etiquetas con el código). | "Esta es su cuenta. Arriba están su nombre, su cédula y el **código de cada uno de sus lotes**, es decir, de sus terrenos." |
| Resaltar **Sector de riego** y el estado **VALORES PENDIENTES / AL DÍA EN PAGOS**. | "Aquí ve su sector y su estado: en **rojo** si tiene valores pendientes; en **verde** si está al día." |
| Resaltar el cuadro grande **Total que debe pagar**. | "Este número grande es **todo lo que debe**, sumado." |
| Bajar a **Obligaciones Pendientes**. Acercar a una fila de agua y una multa. | "Abajo, el detalle: qué debe, de qué año y cuánto. Aquí aparecen el **pago anual de agua**, que se calcula por hectárea de cada lote, y las **multas**, si faltó a una asamblea o a una minga sin justificar." |
| Acercar a una fila con la nota *"Incluye recargo del 10%…"*. | "Fíjese en esta nota: si el agua se paga **después del 31 de marzo**, se suma un **recargo del 10 %**, una sola vez. Hasta el 31 de marzo se paga el valor normal." |
| Bajar a **Comprobantes de Pago Realizados**. Pulsar **Imprimir comprobante**, **PDF** y **Respaldo**. | "Cuando usted paga, la Junta le entrega un **recibo**. Aquí quedan guardados todos. Puede **imprimirlo**, bajarlo en **PDF**, y, si la directiva adjuntó la foto de su transferencia, bajar ese **respaldo**." |
| Bajar a **Historial de Cuentas Pagadas**. Señalar una con *"Pagada antes del sistema"*. | "Y en el historial ve todo lo que ya canceló. Lo que se pagó antes de que existiera el sistema aparece como **'Pagada antes del sistema'**: ese recibo se le entregó en papel." |

### Escena 2.4 — Cómo pagar (4:30 – 5:15)

> Mostrar el bloque **Puntos de Pago Autorizados** (aparece solo si hay deuda). Dejar la cuenta bancaria visible 6 segundos; no leerla número por número.

| En pantalla | Narración |
|---|---|
| Resaltar el bloque **Puntos de Pago Autorizados**: cuenta de ahorros de la Cooperativa OSCUS a nombre de la Junta de Agua La Jones. | "Los pagos se hacen por **transferencia o depósito bancario**. Los datos de la cuenta de la Junta están aquí, a nombre de la **Junta de Agua La Jones**. Anótelos con calma." |
| Resaltar *"Entrega del comprobante: Complejo PROMACERO… Sábados de 08:00 a 12:00"*. | "Después de transferir, **lleve o envíe el comprobante a la Junta**, los sábados de ocho a doce. La directiva **registra su pago** y le da su recibo." |
| Texto en pantalla: "No se paga en efectivo". | "Recuerde: **no se recibe efectivo**. Y si usted ya pagó y todavía le aparece pendiente, es porque falta que la directiva registre su pago. Lleve su comprobante." |

### Escena 2.5 — Mis lotes (5:15 – 5:50)

| En pantalla | Narración |
|---|---|
| Pulsar **Ver mis lotes**. Aparece **Mis lotes** con la tarjeta de cada lote. | "Pulse **Ver mis lotes**. Aquí está cada uno de sus terrenos." |
| Resaltar **Código**, **Sector**, **Superficie**, **Referencia**. | "Con su código, el sector, la **superficie**, que es la que se usa para calcular el agua, y una referencia para ubicarlo." |
| Pulsar **Ver en Google Maps**. | "El botón **Ver en Google Maps** le muestra dónde está en el mapa." |
| Resaltar **Turnos de riego** del lote. | "Y aquí, los **días y horas de riego de su sector**. Si algo de esto está mal, avise en la secretaría para corregirlo." |

### Escena 2.6 — Cerrar sesión (5:50 – 6:00)

| En pantalla | Narración |
|---|---|
| Resaltar **Cerrar Sesión** arriba. | "Al terminar, pulse **Cerrar Sesión**. Esto cierra su cuenta en **este y en todos los aparatos** donde la haya abierto. Es importante, sobre todo si usó un equipo ajeno." |

**Cierre — "Lo que debe recordar"**
1. Su cédula es su usuario; la contraseña temporal se cambia al primer ingreso.
2. En **Mi cuenta** ve todo lo que debe y todo lo que ya pagó.
3. Se paga por **transferencia o depósito**; luego lleve el comprobante a la Junta, sábados de 08:00 a 12:00.

---

# VIDEO 3 — Directiva: usuarios, lotes y turnos de riego

**Duración:** 10 min · **Para:** Administradores y Tesorero · **Se graba con:** cuenta de Administrador

> Antes de empezar, en pantalla: "Este video es para la directiva."

### Escena 3.1 — Entrar a Gestión y el menú (0:00 – 1:15)

| En pantalla | Narración |
|---|---|
| Iniciar sesión como Administrador. Aparece el panel con el menú lateral. | "Cuando entra alguien de la directiva, el sistema abre el panel de **Gestión**. A la izquierda está el menú." |
| Resaltar cada ítem del menú: **Resumen general**, **Gestión de Usuarios**, **Convocatorias**, **Turnos de agua**, y los grupos **Finanzas** y **Directiva**. Mostrar el punto verde **Sistema en línea**. | "Estas son sus herramientas: el resumen, los usuarios, las convocatorias, los turnos... y más abajo, **Directiva**, con la gestión interna y las noticias. **Finanzas** solo lo ve la persona designada como **tesorero**: por seguridad, el resto de la directiva no ve el dinero. El punto verde le confirma que el sistema está en línea." |
| Reducir a tamaño teléfono: el menú pasa a una barra inferior con el botón **Más**. | "En el celular el menú se vuelve una barra abajo; el botón **Más** abre el resto." |

### Escena 3.2 — Resumen general (1:15 – 2:15)

| En pantalla | Narración |
|---|---|
| Abrir **Resumen general**. Resaltar el botón de **actualizar**. | "El **Resumen** es su pantalla de inicio. El botón de las flechitas actualiza los datos." |
| Mostrar los cuatro indicadores de dinero (si es Administrador no aparecen; mostrar la versión del Tesorero y aclarar). | "Si usted es tesorero, ve cuánto se **recaudó este mes**, cuánto **falta por cobrar**, los **egresos** y el **saldo de caja**. Un administrador que no es tesorero no ve estas tarjetas." |
| Resaltar **Acciones rápidas** y pulsar una (por ejemplo, **Registrar usuario**), luego volver. | "Las **acciones rápidas** son atajos a lo que más se hace: registrar un usuario, asignar turnos, convocar una asamblea o una minga." |
| Resaltar **Resumen operativo** y **Próximos eventos**. | "Más abajo, un resumen: cuántos usuarios activos hay, cuántos lotes, cuántos turnos activos, la asistencia promedio; y los próximos eventos." |

### Escena 3.3 — Padrón de usuarios (2:15 – 4:30)

| En pantalla | Narración |
|---|---|
| **Gestión de Usuarios → Padrón**. Resaltar el buscador, los filtros **Todos los sectores** y **Todos los estados**, y **Limpiar filtros**. | "El **Padrón** es la lista de todos los usuarios de la Junta. Para encontrar a alguien, escriba su **cédula o su nombre**. Puede filtrar por sector y por estado: activos o inactivos." |
| Resaltar las columnas: **Usuario**, **Sector**, **Lotes**, **Agua al año**, **Estado**, **Acciones**. | "En cada fila ve el nombre, la cédula, el teléfono, el sector, cuántos lotes tiene, **cuánto pagaría de agua al año** y si está activo. Las acciones están siempre a la derecha." |
| Pulsar **Nuevo usuario**. Llenar **Cédula**, **Nombres**, **Apellidos**. Mostrar los campos opcionales (nacimiento, celular, teléfono, correo, dirección). | "Para registrar a alguien nuevo, pulse **Nuevo usuario**. Son obligatorios la **cédula**, los **nombres** y los **apellidos**. Los demás datos son opcionales. La cédula debe ser ecuatoriana válida y no estar repetida. El celular empieza con 09 y tiene diez números." |
| Marcar **Generar cuenta de acceso para este usuario**. Mostrar las tres opciones de rol. | "Si quiere que la persona pueda entrar al sistema, marque **Generar cuenta de acceso** y elija el rol: **Usuario**, que solo consulta lo suyo; **Administrador**, que es directiva sin finanzas; o **Tesorero**, directiva con finanzas." |
| Pulsar **Guardar**. Aparece la contraseña temporal. Dejarla 5 s. | "Al guardar, el sistema muestra **una sola vez** la **contraseña temporal**. **Anótela y entréguela en mano** a la persona. Si se cierra esta ventana, no se vuelve a ver." |
| Abrir **Editar** del mismo usuario. Mostrar **Estado**, **Cuenta de acceso web**, **Restablecer contraseña**. | "Desde **Editar** cambia sus datos, lo pasa a **Inactivo**, cambia su rol, o **restablece la contraseña** si la olvidó. Al restablecerla, se cierran sus sesiones abiertas." |
| Mostrar el aviso de **cuentas bloqueadas** con **Desbloquear**. | "Si alguien se bloqueó por intentos fallidos, aparece un aviso arriba con el botón **Desbloquear**." |
| Pulsar la papelera de una fila de prueba: leer el aviso. Luego **Ver eliminados** y **Restaurar**. | "La **papelera** elimina a un usuario creado por error. Pero si ya tiene historial, no se borra: queda **oculto** y se conserva su historia. Para ver los ocultos, **Ver eliminados**, y **Restaurar** lo devuelve. Para ocultarlo no debe tener lotes, ni sectores a su cargo, ni deudas." |

### Escena 3.4 — Asignar y transferir un lote (4:30 – 5:30)

| En pantalla | Narración |
|---|---|
| Pulsar el ícono **Asignar lote** de un usuario. Resaltar los botones **Disponibles / Con propietario / Todos** con su contador. | "Para darle un terreno a un usuario, pulse **Asignar lote**. Arriba elija qué lotes ver: **Disponibles**, los que no tienen dueño; **Con propietario**, para transferir uno por venta o herencia; o **Todos**." |
| Elegir un lote. Mostrar **Relación con el lote**: **Propietario titular** o **Representante**, y el aviso "Titularidad única 100 %". | "Elija el lote y la relación: **propietario titular** o **representante**. Un lote pertenece **completo a una sola persona**." |
| Elegir un lote con dueño: se muestra el aviso de la deuda. Pulsar **Transferir lote**. | "Si el lote ya tenía dueño, el sistema le avisa: **las cuotas pendientes del agua pasan al nuevo titular**. Lo que ya se pagó se queda en el historial de quien pagó. Pulse **Transferir lote**." |

### Escena 3.5 — Catastro de lotes (5:30 – 7:00)

| En pantalla | Narración |
|---|---|
| Pestaña **Catastro de lotes**. Resaltar columnas: **Código**, **Sector**, **Titular**, **Superficie**, **Coordenadas**. | "El **Catastro** es el registro de los terrenos: el código, el sector, el dueño, la superficie y la ubicación." |
| Pulsar **Nuevo lote**. Elegir **Sector**. Pulsar **Sugerir** en el código. | "Para registrar un lote nuevo, elija el **sector** y pulse **Sugerir** en el código; el sistema le propone uno, por ejemplo `LJA-001`: tres letras, un guion y números." |
| Escribir la **Superficie (m²)** y señalar la equivalencia en hectáreas. | "Escriba la **superficie en metros cuadrados**. Ojo: es **obligatoria**, porque el agua se cobra **por hectárea**. El sistema le muestra la equivalencia: 10.000 metros son una hectárea." |
| Hacer clic en el mapa; mostrar coordenadas. Llenar **Referencia**. | "Toque el **mapa** para marcar el terreno y escriba una **referencia** para encontrarlo, por ejemplo, 'junto a la acequia'." |
| Pulsar **Guardar lote**. Abrir **Ver ficha**; mostrar **Editar lote** y **Eliminar lote**. | "En **Ver ficha** está todo el lote. **Editar lote** corrige los datos. Si corrige la superficie y hay una cuota pendiente, la cuota se **recalcula**. **Eliminar lote** solo se puede si **nunca tuvo cuotas de agua**." |

### Escena 3.6 — Turnos de agua (7:00 – 10:00)

| En pantalla | Narración |
|---|---|
| Menú **Turnos de agua**. Resaltar las tarjetas de cada sector con su **representante**. | "Los **turnos de riego** son **por sector**. El agua llega al sector por un mismo canal y la recibe su **representante**, en nombre de todos. Arriba ve cada sector con su representante." |
| En una tarjeta pulsar **Designar** (o **Cambiar**). Buscar por nombre o cédula y elegir. | "Para elegir o cambiar al representante, pulse **Designar** o **Cambiar**, busque a la persona y confírmela. Debe ser un usuario activo." |
| Alternar **Tabla** y **Calendario semanal**. Usar el filtro de sector, día y texto. | "Los turnos se ven en **tabla** o en **calendario semanal**. Puede filtrar por sector, día o texto." |
| Pulsar **Nuevo turno**. Elegir **Sector**, **Día**, **Inicio**, **Fin**. | "Para crear un turno, pulse **Nuevo turno**: elija el **sector**, el **día**, la hora de **inicio** y la hora de **fin**." |
| Intentar guardar un horario que se cruza con otro del mismo sector; mostrar el error. | "El sistema **no deja** que dos turnos del mismo sector se crucen. Si pasa, le avisa. Un turno que cruza la medianoche puede durar como máximo doce horas." |
| Guardar. Mostrar el ícono de **editar** y de **eliminar** (con confirmación). Volver al portal público y mostrar que el turno ya aparece. | "Puede **editar** o **eliminar** un turno; al eliminar, el sistema le pide confirmar. Y mire: apenas guarda, el turno ya aparece en el **cronograma público**." |

**Cierre — "Lo que debe recordar"**
1. Cada persona es un **usuario** del Padrón; cada terreno es un **lote** del Catastro con superficie.
2. Al crear una cuenta, entregue la contraseña temporal **en mano**.
3. Los turnos son **por sector** y los recibe el **representante**.

---

# VIDEO 4 — Directiva: asambleas y mingas

**Duración:** 9 min · **Para:** Administradores y Tesorero · **Se graba con:** cuenta de Administrador

### Escena 4.1 — Idea general (0:00 – 0:45)

| En pantalla | Narración |
|---|---|
| Menú **Convocatorias**. Resaltar pestañas **Asambleas** y **Mingas**. Mostrar el diagrama de pasos en pantalla: *Crear → Convocar → Tomar asistencia → Acta → Finalizar*. | "Las asambleas y las mingas se manejan casi igual. Siguen un camino: **crear** el evento, **convocar** a la gente, **tomar asistencia**, hacer el **acta** y, al final, **finalizar**. Al finalizar, el sistema genera automáticamente las multas de quienes faltaron sin justificar." |

### Escena 4.2 — Crear una asamblea (0:45 – 2:30)

| En pantalla | Narración |
|---|---|
| **Asambleas → Nueva asamblea**. Mostrar **Ordinaria** y **Extraordinaria**. | "Pulse **Nueva asamblea**. Primero elija el tipo: **ordinaria**, la sesión periódica que manda el estatuto, o **extraordinaria**, una sesión urgente con un tema específico." |
| Llenar **Título o asunto**, **Fecha**, **Hora de inicio**, **Lugar**. Mostrar que no deja fecha pasada. | "Escriba el asunto, la fecha, la hora y el lugar. La fecha no puede ser anterior a hoy." |
| Abrir **Sector convocado**. | "Si la asamblea es solo para un sector, elíjalo. Si lo deja vacío, se convoca a **todos**." |
| **Orden del día → Añadir punto**, escribir 2 puntos. | "Con **Añadir punto** arma el **orden del día**: los temas que se van a tratar." |
| Dejar marcada **Generar multa automática por inasistencia no justificada**. | "Esta casilla decide si se **multa** a quien no asista y no justifique. El valor sale de la tarifa vigente." |
| **Guardar convocatoria**. | "Pulse **Guardar convocatoria**." |

### Escena 4.3 — La tarjeta de la asamblea y cómo convocar (2:30 – 4:00)

| En pantalla | Narración |
|---|---|
| Mostrar la tarjeta: tipo, estado, sector; fecha, lugar, multa. Resaltar el **estado**. | "Cada asamblea tiene su **tarjeta**. Arriba, el tipo y el **estado**: Borrador, Programada, Convocada, Realizada o Cancelada. Abajo, la fecha, el lugar y la multa." |
| Pulsar **Programar** y luego **Marcar convocada**. | "Con **Programar** y **Marcar convocada** usted va cambiando el estado a medida que avanza." |
| Pulsar **Convocatoria en PDF → Generar PDF**. | "**Convocatoria en PDF** genera el documento oficial para imprimir y pegar." |
| Pulsar **Convocar por WhatsApp**. | "Y **Convocar por WhatsApp** publica el aviso en el **grupo de la Junta**. Se envía **una sola vez** por evento. Para esto, WhatsApp debe estar conectado; eso lo vemos en el video 6." |
| Mostrar **Documentos firmados**: **Subir firmado** y **Ver** para la convocatoria. | "Cuando la convocatoria ya está firmada, escanéela y súbala con **Subir firmado**. Acepta PDF, JPG o PNG de hasta **10 megas**. Con **Ver** la abre de nuevo." |
| Resaltar el filtro de tipo, sector y fechas (**Hoy y próximas** / **Anteriores**). | "Arriba de la lista están los filtros, para encontrar rápido cualquier asamblea." |

### Escena 4.4 — Tomar asistencia (4:00 – 5:30)

| En pantalla | Narración |
|---|---|
| Pulsar **Tomar asistencia**. Mostrar la barra de números: **Padrón, Presentes, Ausentes, Justificados, Pendientes**. | "El día de la asamblea, pulse **Tomar asistencia**. Arriba van los números: cuántos hay en el padrón, cuántos están presentes, ausentes, justificados y pendientes." |
| Marcar a varios como **Presente**; a uno **Ausente**; a uno **Justificado** y pulsar **Adjuntar archivo**. | "Marque a cada persona: **Presente**, **Ausente** o **Justificado**. Si alguien avisó con una razón válida, márquelo **Justificado** y **adjunte** el papel o la foto: esa persona **no** recibe multa." |
| Mostrar **Todos presentes** y **Todos ausentes**. Usar el filtro **Pendientes**. | "Para ir más rápido, **Todos presentes** marca a todos y luego usted corrige a los que faltaron. El filtro **Pendientes** le muestra a quién le falta marcar." |
| Pulsar **Guardar asistencia**. | "No olvide **Guardar asistencia**." |

### Escena 4.5 — El acta (5:30 – 6:45)

| En pantalla | Narración |
|---|---|
| Pulsar **Acta**. Mostrar cada punto del orden del día con **Deliberación y debate** y **Resolución y acuerdos**. | "Con **Acta** registra lo que pasó: por cada punto, lo que se **conversó** y lo que se **resolvió**." |
| Pulsar **Añadir tema nuevo**: **Tema o asunto**, **Agregar al acta**. | "Si surge un tema que no estaba, use **Añadir tema nuevo**." |
| Pulsar **Guardar acta**, luego **Generar PDF**. Resaltar el aviso sobre revisar antes de generar. | "**Guardar acta** y después **Generar PDF**. Antes de generar, **revise**: el PDF usa a los presentes que están registrados en ese momento y lo que usted escribió." |
| **Subir firmado** y luego **Ver firmada**. | "Cuando el acta está firmada, **súbala escaneada**. Desde ese momento las personas usuarias con cuenta pueden verla en Comunicaciones." |

### Escena 4.6 — Finalizar o cancelar (6:45 – 7:30)

| En pantalla | Narración |
|---|---|
| Pulsar **Finalizar**. Mostrar el aviso de confirmación. | "Cuando todo está listo, pulse **Finalizar**. Aquí pasa lo importante: el sistema **genera las multas** de todos los que quedaron **Ausentes**. A los justificados no. Para finalizar deben estar registradas **todas** las asistencias y haber llegado la fecha y hora del evento." |
| Mostrar **Cancelar asamblea** y su confirmación. | "Si la asamblea no se va a hacer, use **Cancelar asamblea**: **no** genera multas. Es una acción que no se deshace, por eso el sistema pregunta." |

### Escena 4.7 — Mingas (7:30 – 9:00)

| En pantalla | Narración |
|---|---|
| **Mingas → Nueva minga**. Mostrar campos: **Actividad**, **Trabajo a realizar**, **Fecha**, **Hora**, **Lugar de encuentro**, **Sector**, **Aplica multa por ausencia**. | "Las **mingas** funcionan igual. Pulse **Nueva minga**: escriba la **actividad**, el **trabajo a realizar**, la fecha, la hora, el **lugar de encuentro** y el sector. Marque si la inasistencia lleva **multa**." |
| Mostrar la tarjeta, **Lista de asistencia** (**Generar PDF**, **Subir firmado**, **Ver**). | "La tarjeta es parecida. La **lista de asistencia** se imprime, se firma en la minga y se sube escaneada." |
| **Registrar asistencia**: mostrar **Marcar visibles presentes**. | "Para el día de la minga, **Registrar asistencia**. El botón **Marcar visibles presentes** marca de una vez a todos los que se ven en la lista, útil cuando se filtra por sector." |
| **Finalizar minga** / **Cancelar minga**. | "Al terminar, **Finalizar minga** genera las multas de los ausentes. Si se suspende, **Cancelar minga**." |

**Cierre — "Lo que debe recordar"**
1. Camino de todo evento: crear → convocar → asistencia → acta → **Finalizar**.
2. **Finalizar** genera las multas a los ausentes **no justificados**; **Cancelar** no genera nada.
3. Suba siempre los documentos **firmados**: quedan de respaldo.

---

# VIDEO 5 — Tesorería: cobros, egresos y pago anual

**Duración:** 12 min · **Para:** el Tesorero · **Se graba con:** cuenta de Tesorero

> Solo el **Tesorero** ve este grupo. Un Administrador común no ve el menú **Finanzas**. Si todavía no hay ningún tesorero activo, un administrador puede designar al primero desde **Gestión de Usuarios**.

### Escena 5.1 — Cómo está organizada Finanzas (0:00 – 0:45)

| En pantalla | Narración |
|---|---|
| Resaltar el grupo **Finanzas** del menú: **Cobros y pagos**, **Tarifas y pago anual**, **Historial financiero**. | "Si usted es el tesorero, ve el grupo **Finanzas**. Tiene tres partes: **Cobros y pagos**, para recibir y gastar el dinero; **Tarifas y pago anual**, para fijar los valores y emitir el cobro del año; e **Historial financiero**, para revisar recibos, balances y deudores." |

### Escena 5.2 — Cobrar a un usuario (0:45 – 3:45)

| En pantalla | Narración |
|---|---|
| **Cobros y pagos → Cobrar**. Mostrar las 4 tarjetas: **Saldo de caja**, **Cobrado este mes**, **Por cobrar**, **Usuarios con deuda**. | "Arriba, en cuatro tarjetas, el estado de la caja." |
| Escribir 2 letras del apellido en el buscador; elegir al usuario. | "Para cobrar, **busque al usuario** por apellido, nombre o cédula. Con dos letras ya empieza a buscar." |
| Mostrar pestañas **Agua anual** y **Multas y otros**. | "Elija la pestaña: **Agua anual** o **Multas y otros**. **Se cobran por separado.**" |
| En **Agua anual**: marcar la cuota; mostrar *"Cuota + recargo del 10 %"* y el total. | "Marque lo que va a pagar. Si el pago es después del 31 de marzo, el sistema suma el **recargo del 10 %** y se lo muestra separado." |
| En **Multas y otros**: mostrar el agrupado por año y por mes y **Seleccionar todas**. | "Las multas se agrupan por año y mes. Puede marcar una por una o usar **Seleccionar todas**." |
| Panel **Caja**: resaltar el total, **Forma de pago** (**Transferencia** o **Depósito**), **Número de referencia**. | "A la derecha está la **Caja**. Elija **Transferencia** o **Depósito** y escriba el **número de referencia** del banco. **No se recibe efectivo.**" |
| Resaltar **Comprobante bancario** y adjuntar el archivo. Mostrar el mensaje bajo el botón cuando falta. Repetir en la pestaña **Multas y otros**. | "Tanto para el **agua anual** como para las **multas**, debe **adjuntar el comprobante del banco**: foto o PDF de hasta 10 megas. Sin eso, el botón queda bloqueado y le dice qué falta." |
| Pulsar **Registrar pago** y confirmar. Aparece el recibo `REC-...`. | "Pulse **Registrar pago** y confirme. El sistema crea el **recibo** con su número." |
| Pulsar **Descargar PDF** / **Imprimir comprobante**. Mostrar **Seguir cobrando a este usuario** y **Cobrar a otro usuario**. | "Descargue o imprima el recibo y entréguelo. Luego puede seguir con el mismo usuario o pasar a otro." |

### Escena 5.3 — Egresos (3:45 – 5:15)

| En pantalla | Narración |
|---|---|
| Pestaña **Egresos**. Mostrar el total y los filtros **Desde / Hasta**. | "En **Egresos** se registran los gastos de la Junta. Arriba, el total del período, y puede filtrar por fechas." |
| **Registrar egreso**. Llenar **Fecha**, **Valor (USD)**, **Concepto**. Mostrar opcionales: proveedor, RUC o cédula, N.º de factura, descripción. | "Pulse **Registrar egreso**. Son obligatorios la **fecha**, el **valor** y el **concepto**. Si puede, anote también el proveedor, el RUC y el número de factura." |
| Adjuntar la **Evidencia**. Intentar guardar sin ella y mostrar el error. | "**Atención:** la **evidencia es obligatoria**: la factura o su foto, en PDF o imagen de hasta 10 megas. Sin ella, el egreso no se guarda. Así todo gasto queda respaldado." |
| Texto en pantalla: "Un egreso equivocado no se corrige desde aquí". | "Revise bien antes de guardar. Hoy **un egreso registrado por error no se puede anular desde la pantalla**: si le pasa, avise a soporte técnico y ellos lo corrigen. Lo mismo para anular una obligación o crear un sector." |
| Mostrar la columna **Evidencia**: **Ver** y **Adjuntar** (en egresos antiguos sin evidencia). | "En la lista, la columna **Evidencia** abre el archivo con **Ver**. Los egresos antiguos que no la tienen permiten **Adjuntar** una después." |

### Escena 5.4 — Caja previa (5:15 – 6:00)

| En pantalla | Narración |
|---|---|
| Pestaña **Caja previa**. Mostrar el total. Pulsar **Registrar valor**: **Fecha**, **Valor**, **Descripción**. | "Si la Junta ya tenía dinero en caja **antes** de usar el sistema, por ejemplo lo que se recaudó en papel durante el año, se anota aquí con **Registrar valor**." |
| Mostrar un registro con **Anular**. | "Este valor **se suma al saldo de caja**, pero **no crea recibos ni pagos**. Si se equivocó, **Anular** pide un motivo." |

### Escena 5.5 — Tarifas (6:00 – 7:15)

| En pantalla | Narración |
|---|---|
| **Tarifas y pago anual → Tarifas**. Resaltar las tarjetas de los tres conceptos: pago anual de agua (**por hectárea**), multa de asamblea, multa de minga. | "En **Tarifas** están los valores vigentes: el **agua por hectárea**, la **multa por faltar a una asamblea** y la **multa por faltar a una minga**." |
| Pulsar **Cambiar tarifa**. Mostrar **Valor (USD)** y **Rige desde**. Resaltar el aviso. | "Para cambiar un valor, pulse **Cambiar tarifa**, escriba el **nuevo valor** y **desde qué fecha rige**. La tarifa anterior se cierra el día anterior. **Las cuotas que ya se emitieron no cambian.**" |
| Mostrar la tabla de historial con **Vigente**, **Programada**, **Histórica**. | "Abajo queda el historial de cada tarifa, para saber qué valor regía en cada fecha." |

### Escena 5.6 — Emitir el pago anual (7:15 – 9:00)

| En pantalla | Narración |
|---|---|
| Pestaña **Pago anual**. Elegir el **Año**. Mostrar *Sin emitir*. | "Una vez al año se **emite el pago anual de agua**. Elija el **año**." |
| Mostrar **Valor por hectárea (Opcional)**. | "Si deja vacío el valor por hectárea, usa la **tarifa vigente al 1 de enero** de ese año." |
| Mostrar la **vista previa**: obligaciones, hectáreas, valor por hectárea, total, y **Ver cuota de cada lote**. | "Antes de emitir, el sistema le muestra una **vista previa**: cuántas cuotas se van a crear, las hectáreas, el valor y el total. Puede ver la cuota de **cada lote**. **Revise bien.**" |
| Mostrar la alerta de lotes sin superficie y el botón **Completar superficie**. | "Si algún lote no tiene superficie, **no se emite nada**: el sistema le lista esos lotes y con **Completar superficie** los corrige aquí mismo." |
| Mostrar la alerta de superficie provisional (1 ha). | "Si ve el aviso de **superficie provisional de demostración, 1 hectárea**, corríjalo en el Catastro antes de emitir." |
| Pulsar **Emitir … obligaciones** y confirmar. Mostrar el resultado: **Emitidas / Cobradas / Pendientes**. | "Pulse **Emitir** y confirme. Cada lote con dueño recibe su cuota del año. Es **seguro repetirlo**: las cuotas que ya existen no se duplican." |
| Texto en pantalla: "Hasta el 31 de marzo: valor normal. Desde el 1 de abril: + 10 % (una sola vez)". | "Recuerde la regla: **hasta el 31 de marzo** se cobra el valor normal; **desde el 1 de abril**, se suma un **10 % una sola vez**." |


### Escena 5.7 — Historial financiero (9:00 – 10:30)

| En pantalla | Narración |
|---|---|
| **Historial financiero → Recibos**. Mostrar filtros de fecha, **Estado** (**Vigentes / Anulados**), **Tipo** (**Pago anual de agua / Multas y otros**) y buscador. | "En **Recibos** están todos los pagos. Filtre por fechas, estado, tipo o texto." |
| En un recibo: **imprimir/descargar**, **Subir comprobante bancario**. | "En cada recibo puede **imprimirlo**, **descargarlo** y **subir el comprobante bancario**, si falta." |
| En un recibo de prueba: **Anular pago**; escribir el motivo y confirmar. Mostrar que la obligación vuelve a **pendiente**. | "Si registró un pago por equivocación, use **Anular pago** y escriba el **motivo**. Las obligaciones **vuelven a quedar pendientes**. El recibo no se borra: queda marcado como **Anulado**." |
| Pestaña **Ingresos y egresos**: abrir un año y un mes. | "En **Ingresos y egresos** ve el movimiento por **año y por mes**: lo que entró, lo que salió y el **balance**." |

### Escena 5.8 — Deudores (10:30 – 11:15)

| En pantalla | Narración |
|---|---|
| Pestaña **Deudores**. Resaltar **Total adeudado**, y las tarjetas **Agua**, **Multas de asambleas**, **Multas de mingas**. | "**Deudores** le dice cuánto se debe en total y de qué: agua, multas de asambleas y multas de mingas." |
| Usar buscador y filtro **Mostrar deudores de**. Abrir el detalle de un usuario. | "Abajo, cada usuario: el **año en curso** desglosado —el agua por lote con su recargo, y las multas mes a mes— y los **años anteriores** en un solo valor." |
| Pulsar **Imprimir** y **Descargar PDF**. | "Puede **imprimir** el reporte o **descargarlo en PDF** para llevarlo a la asamblea." |

### Escena 5.9 — Histórico en papel (11:15 – 12:00)

| En pantalla | Narración |
|---|---|
| **Gestión de Usuarios → Padrón**, botón **Histórico** (o el ícono del libro en la fila). Buscar al usuario. | "Para pasar al sistema lo que cada usuario debía según los **cuadernos en papel**, use **Histórico** en el Padrón." |
| Mostrar las tres pestañas: **Agua del año** (**Debe / Ya pagó**), **Años anteriores**, **Multas del año** (mes a mes). Resaltar **Quedará pendiente**. | "Tiene tres pestañas. En **Agua del año**, por cada lote marque **Debe** o **Ya pagó**. En **Años anteriores**, un solo valor acumulado. En **Multas del año**, mes a mes. Abajo siempre ve el total que **quedará pendiente**." |
| Resaltar la nota: *Vacío = sin cambios · 0 = quitar lo pendiente*. | "Puede volver a abrirlo para corregir. Un campo **vacío** no cambia nada y un **cero** quita lo pendiente. **Ya pagó** deja la cuota pagada **sin recibo y sin sumar a la caja**. Lo que ya se cobró en el sistema no se toca." |

**Cierre — "Lo que debe recordar"**
1. **Cobrar:** referencia bancaria y **comprobante del banco** siempre, en el agua anual y en las multas.
2. **Egresos:** la **evidencia es obligatoria**.
3. **Equivocaciones:** los pagos se **anulan con motivo**, no se borran. Un egreso equivocado se corrige con soporte técnico.
4. **Antes de emitir el pago anual**, revise las superficies de los lotes.

---

# VIDEO 6 — Directiva: noticias, auditoría, inventario, plan anual y WhatsApp

**Duración:** 5 min · **Para:** Administradores y Tesorero

### Escena 6.1 — Noticias (0:00 – 1:30)

| En pantalla | Narración |
|---|---|
| Menú **Noticias** (grupo Directiva). Mostrar la lista: imagen, título, etiquetas, fecha. | "En **Noticias** usted publica los avisos que ve la comunidad en el portal. Las **cinco más recientes** pasan en el carrusel del inicio." |
| **Nueva noticia**. Llenar **Título**, **Etiquetas**, **Descripción corta**, **Descripción larga**. | "Pulse **Nueva noticia**. Escriba el **título**, las **etiquetas** —en minúscula, sirven para filtrar—, una **descripción corta**, que sale en las tarjetas, y la **descripción larga**, que es el texto completo." |
| Adjuntar **Imagen** (JPG o PNG, 16:9). | "Agregue una **imagen** JPG o PNG de hasta 10 megas. Se recomienda **horizontal**." |
| **Publicar noticia**. Ver el aviso verde. Abrir el portal y mostrar la noticia en el carrusel. | "Pulse **Publicar noticia**. Ya está en el portal." |
| Mostrar **Editar** y **Eliminar** (con confirmación). | "Puede **editar** o **eliminar**; al eliminar le pregunta, porque no se puede deshacer." |

### Escena 6.2 — Gestión interna (1:30 – 3:15)

| En pantalla | Narración |
|---|---|
| **Gestión interna → Auditoría**. Mostrar columnas y filtros **Desde / Hasta / Acción / Entidad**. | "**Auditoría** registra **quién hizo qué, cuándo y desde dónde**: cobros, anulaciones, altas, cambios de cuenta, inicios de sesión. Sirve para dar **transparencia**: nada se hace a escondidas. Filtre por fechas, acción o entidad." |
| Mostrar una alerta de seguridad (intento de ingreso). | "Revise de vez en cuando las alertas de seguridad, como los intentos de ingreso fallidos." |
| Pestaña **Inventario**. **Registrar bien**: nombre, código, cantidad, valor, estado, ubicación. Mostrar el **valor total**. | "En **Inventario** se anotan los **bienes de la Junta**: herramientas, compuertas, equipos. Con su cantidad, valor, estado físico y dónde están." |
| Pestaña **Plan anual**. **Nuevo plan** (año), **Actividad** (fechas), **Editar** (estado **Cumplida**). | "En **Plan anual** la directiva anota las **actividades del año** con sus fechas. Cuando una se cumple, la marca y escribe el resultado. Así la Asamblea puede ver qué se hizo." |

### Escena 6.3 — WhatsApp Web (3:15 – 4:30)

| En pantalla | Narración |
|---|---|
| Menú lateral, abajo: **WhatsApp Web**. Se abre el panel. | "Para publicar las convocatorias directamente en el grupo de WhatsApp, abra **WhatsApp Web**, abajo en el menú." |
| **Conectar WhatsApp**. Aparece el **código QR**. | "Pulse **Conectar WhatsApp**. Sale un **código QR**." |
| Escanear con un celular (mostrar grabación aparte): WhatsApp → **Dispositivos vinculados**. | "En el **teléfono de la Junta**, abra WhatsApp, entre a **Dispositivos vinculados** y escanee el código." |
| Mostrar el estado **WhatsApp conectado**. Elegir el grupo y pulsar **Usar este grupo**. | "Cuando diga **WhatsApp conectado**, elija el **grupo de convocatorias** y pulse **Usar este grupo**." |
| Mostrar **Desvincular** y, como texto, el estado "Servicio de WhatsApp no disponible". | "**Desvincular** cierra la conexión. Si algún día aparece **'servicio no disponible'**, no se preocupe: el resto del sistema sigue funcionando; solo falla el envío al grupo." |

### Escena 6.4 — Cierre de la serie (4:30 – 5:00)

| En pantalla | Narración |
|---|---|
| Pantalla final con el logotipo, la dirección del sistema, y el texto: *Atención: sábados de 08:00 a 12:00 · Complejo PROMACERO, sector La Merced · 098 355 3457 · juntalajones@gmail.com*. | "Ese es el sistema de nuestra Junta. Está hecho para que todos veamos las mismas cuentas, los mismos turnos y las mismas convocatorias. Si tiene dudas, acérquese a la secretaría los sábados de ocho a doce. **Gracias por cuidar el agua de todos.**" |

**Cierre — "Lo que debe recordar"**
1. Noticias y convocatorias salen al portal apenas se publican.
2. **Auditoría** deja todo registrado; no se borra nada.
3. **WhatsApp** solo hace falta si quiere convocar por el grupo.

---

## 4. Recomendaciones para la directiva (si se agrega una pantalla final a los videos 3 a 6)

- Mantener **al menos dos administradores activos**.
- No compartir contraseñas; cada persona con su cuenta.
- Registrar la **superficie real** de cada lote antes de emitir el pago anual.
- Adjuntar el **comprobante bancario** de cada pago para tener respaldo.
- Revisar la **auditoría** periódicamente.

## 5. Preguntas frecuentes (se pueden grabar como cortos de 30 segundos para redes y WhatsApp)

| Pregunta | Respuesta corta |
|---|---|
| ¿Puedo pagar en efectivo? | No. Se paga por transferencia o depósito bancario; luego lleve el comprobante a la Junta. |
| ¿Cómo se calcula el agua? | Valor por hectárea de la tarifa vigente × las hectáreas de su lote (10.000 m² = 1 ha). |
| ¿Qué pasa si vendo mi lote? | Las cuotas pendientes pasan al nuevo dueño; lo ya pagado queda en su historial. |
| ¿Cuándo me ponen una multa? | Al finalizar una asamblea o minga, si usted estuvo **ausente** sin justificar y el evento tenía multa. |
| ¿Hay recargo? | Sí: 10 % **una sola vez** si el agua se paga después del 31 de marzo. |
| ¿Dónde veo el acta? | En **Comunicaciones → Ver Acta Firmada**, con la sesión iniciada. |
| Pagué y sigue pendiente | Falta que la directiva registre su pago. Lleve su comprobante. |
| Olvidé mi contraseña | Escriba al WhatsApp de la Junta (098 355 3457) o acérquese los sábados de 08:00 a 12:00: la directiva le da una temporal. |
| Mi sesión se cerró en todos lados | Es normal: **Cerrar Sesión** cierra la cuenta en todos los aparatos. |

## 6. Lista de verificación antes de grabar

- [ ] Ambiente de pruebas con datos ficticios (sin cédulas ni nombres reales).
- [ ] Los cambios de la sección 2 están publicados en el ambiente de pruebas.
- [ ] Cuentas listas: Usuario con deudas y pagos, Administrador, Tesorero.
- [ ] Una noticia, una asamblea, una minga y turnos cargados en los tres sectores.
- [ ] Un usuario sin registrar (para el alta en vivo) y un pago listo para anular.
- [ ] Teléfono con WhatsApp de prueba para el QR (video 6) o grabación aparte.
- [ ] Navegador limpio: sin marcadores, sin pestañas, sin notificaciones.
- [ ] Narración revisada por alguien de la Junta para confirmar el lenguaje, y voz sintética probada con una escena (nombres, siglas y números).
