# Narración limpia de la serie de capacitación

Texto listo para la **voz sintética**. Es solo lo que se dice: lo que se ve en pantalla está en el [guion maestro](../../GUION_VIDEO_CAPACITACION.md) y en la [guía de tomas](../GUIA_DE_TOMAS.md).

| Archivo | Video | Duración aprox. |
|---|---|---|
| [`video-1-portal.md`](video-1-portal.md) | Conozca el portal de su Junta | 5 min |
| [`video-2-mi-cuenta.md`](video-2-mi-cuenta.md) | Mi cuenta: cuánto debo y cómo pago | 6 min |
| [`video-3-usuarios-lotes-turnos.md`](video-3-usuarios-lotes-turnos.md) | Directiva: usuarios, lotes y turnos de riego | 10 min |
| [`video-4-asambleas-mingas.md`](video-4-asambleas-mingas.md) | Directiva: asambleas y mingas | 9 min |
| [`video-5-tesoreria.md`](video-5-tesoreria.md) | Tesorería: cobros, egresos y pago anual | 12 min |
| [`video-6-gestion-interna.md`](video-6-gestion-interna.md) | Directiva: noticias, auditoría, inventario, plan anual y WhatsApp | 5 min |

## Cómo está escrita

- Habla de **usted**. Usa solo las palabras **usuario** y **usuaria**.
- Frases cortas, una idea por frase, para que la voz sintética respire bien y el subtítulo se lea completo.
- Cada **escena** empieza con su número y un tiempo aproximado. El tiempo es una guía: se ajusta al montar.
- `[pausa]` marca una pausa de un segundo. `[pausa larga]`, dos segundos (por ejemplo, cuando hay que mirar una pantalla). Si la herramienta de voz acepta SSML, conviértalas en `<break time="1s"/>` y `<break time="2s"/>`; si no, bórrelas y deje la pausa en el montaje.
- Las palabras de los botones van entre comillas la primera vez, tal como se ven en pantalla: «Nuevo usuario».

## Cómo se escriben los números y las siglas

La voz sintética lee mejor lo que ya está escrito como se pronuncia. Los textos ya traen así los números, los teléfonos, las horas y la mayoría de las siglas (jota pe ge, cu erre, erre u ce). Se dejaron **con su escritura normal** los nombres propios y los nombres de botones que se ven en pantalla, para que los subtítulos salgan bien. Esas palabras hay que cambiarlas **solo al generar la voz**, con el diccionario de pronunciación de la herramienta (o con un buscar y reemplazar antes de pegar el texto):

| En el texto (y en los subtítulos) | Para la voz |
|---|---|
| PDF | pe de efe |
| WhatsApp | guásap |
| Google Maps | Gúgol Maps |

Si agrega frases nuevas, siga estas reglas:

| En pantalla | En la narración |
|---|---|
| JPG / PNG | jota pe ge / pe ene ge |
| QR | cu erre |
| RUC | erre u ce |
| PROMACERO | Promacero (en minúscula, para que no la deletree) |
| 10 % | diez por ciento |
| 31 de marzo | treinta y uno de marzo |
| 08:00 a 12:00 | de ocho de la mañana a doce del día |
| 098 355 3457 | cero nueve ocho, tres cinco cinco, tres cuatro cinco siete |
| m² | metros cuadrados |
| 10.000 m² | diez mil metros cuadrados |
| USD, $ | dólares |
| N.º | número |
| 10 MB | diez megas |

Los números de cédula, de cuenta bancaria y de recibo **no se leen**: se dejan en pantalla.

## Prueba de voz (2026-11-30)

Se sintetizó cada narración con las voces en español de Windows (Microsoft Helena, es-ES), aplicando el diccionario de pronunciación y las pausas. Sirve para comprobar que el texto se lee sin errores y para estimar tiempos; **no es la voz final** y la prueba no incluye una escucha humana: antes de generar los seis videos, haga que alguien de la Junta escuche una escena con la voz elegida.

| Video | Palabras | Narración con pausas | Duración planeada del video |
|---|---|---|---|
| 1 | 558 | 4,2 min | 5 min |
| 2 | 677 | 5,0 min | 6 min |
| 3 | 866 | 6,7 min | 10 min |
| 4 | 648 | 5,4 min | 9 min |
| 5 | 972 | 7,3 min | 12 min |
| 6 | 397 | 3,2 min | 5 min |

La narración dura menos que el video planeado a propósito: el resto es tiempo de pantalla para que se vea cada acción. Si algún clip queda más corto que su narración, agregue pausas o alargue la pantalla; no acelere la voz, porque parte del público tiene poca experiencia.

Qué mirar al escuchar la prueba: cómo dice «guásap», «pe de efe» y «Promacero»; que los números de teléfono salgan separados en grupos; y que las pausas de un y dos segundos alcancen para ver lo que se explica.

## Datos de contacto confirmados (para el cierre)

- Atención: sábados de ocho de la mañana a doce del día.
- Sede: Complejo PROMACERO, sector La Merced, cantón Patate.
- WhatsApp y teléfono: cero nueve ocho, tres cinco cinco, tres cuatro cinco siete.
- Correo: juntalajones arroba gmail punto com.
