// La nube se habilita con una carpeta temporal y una capacidad pequeña (1 MB) para probar el límite común.
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
process.env.NUBE_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'junta-nube-'));
process.env.NUBE_CAPACIDAD_MB = '1';
process.env.NUBE_MAX_ARCHIVO_MB = '1';

const { resetDatabase, closeDatabase } = require('../helpers/testEnv');
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const app = require('../../src/app');
const db = require('../../src/config/db');
const nubeService = require('../../src/services/nubeService');
const { rutaArchivo } = require('../../src/services/nubeStorage');
const { crearUsuario, auth } = require('../helpers/fixtures');

const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');
const EXE = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(64, 1)]);
const KB = 1024;

let presidente, tesorero, socio;
let compartido, personalPresidente, personalTesorero;

const api = (usuario) => ({
  get: (url) => request(app).get(`/api/nube${url}`).set(auth(usuario)),
  post: (url, cuerpo) => request(app).post(`/api/nube${url}`).set(auth(usuario)).send(cuerpo),
  patch: (url, cuerpo) => request(app).patch(`/api/nube${url}`).set(auth(usuario)).send(cuerpo),
  delete: (url) => request(app).delete(`/api/nube${url}`).set(auth(usuario)),
  subir: (espacioId, contenido, nombre, carpeta) =>
    request(app)
      .post(`/api/nube/espacios/${espacioId}/archivos${carpeta ? `?carpeta=${carpeta}` : ''}`)
      .set(auth(usuario))
      .attach('archivo', contenido, nombre)
});

const archivosEnTmp = () => fs.readdirSync(path.join(process.env.NUBE_DIR, 'tmp')).length;
const uuidDe = async (id) => (await db.query('SELECT uuid FROM nube_archivos WHERE id = ?', [id]))[0][0].uuid;

async function espaciosDe(usuario) {
  const res = await api(usuario).get('/espacios');
  assert.equal(res.status, 200, JSON.stringify(res.body));
  return {
    compartido: res.body.find((e) => e.tipo === 'COMPARTIDO').id,
    personal: res.body.find((e) => e.tipo === 'PERSONAL').id
  };
}

before(async () => {
  await resetDatabase();
  presidente = await crearUsuario({ rol: 'ADMIN', nombres: 'Juan Carlos', apellidos: 'Pérez López' });
  tesorero = await crearUsuario({ rol: 'TESORERO', nombres: 'María', apellidos: 'Lema Toapanta' });
  socio = await crearUsuario();
  ({ compartido, personal: personalPresidente } = await espaciosDe(presidente));
  ({ personal: personalTesorero } = await espaciosDe(tesorero));
});
after(async () => {
  await closeDatabase();
  fs.rmSync(process.env.NUBE_DIR, { recursive: true, force: true });
});

test('los socios no tienen acceso a la nube', async () => {
  for (const url of ['/estado', '/espacios', `/espacios/${compartido}/contenido`]) {
    assert.equal((await api(socio).get(url)).status, 403, url);
  }
  assert.equal((await api(socio).subir(compartido, PDF, 'acta.pdf')).status, 403);
  assert.equal((await request(app).get('/api/nube/espacios')).status, 401);
});

test('la directiva ve el compartido y su propio espacio personal', async () => {
  assert.deepEqual((await api(presidente).get('/estado')).body, { habilitada: true });
  const res = await api(presidente).get('/espacios');
  assert.deepEqual(res.body.map((e) => e.tipo), ['COMPARTIDO', 'PERSONAL']);
  assert.notEqual(personalPresidente, personalTesorero);
  assert.equal((await espaciosDe(tesorero)).compartido, compartido);
});

test('sube, lista y descarga un archivo con su nombre original (tildes incluidas)', async () => {
  const subida = await api(presidente).subir(compartido, PDF, 'Acta de reunión ñandú.pdf');
  assert.equal(subida.status, 201, JSON.stringify(subida.body));
  assert.equal(subida.body.nombre, 'Acta de reunión ñandú.pdf');
  assert.equal(subida.body.mime, 'application/pdf');
  assert.equal(subida.body.vista_previa, true);
  assert.equal(archivosEnTmp(), 0, 'no deben quedar temporales');

  const lista = await api(tesorero).get(`/espacios/${compartido}/contenido`);
  const archivo = lista.body.archivos.find((a) => a.id === subida.body.id);
  assert.equal(archivo.tamano_bytes, PDF.length);
  assert.equal(archivo.subido_por, 'Juan Pérez');

  const descarga = await api(tesorero).get(`/archivos/${subida.body.id}/descargar`).buffer(true).parse((res, cb) => {
    const partes = [];
    res.on('data', (d) => partes.push(d));
    res.on('end', () => cb(null, Buffer.concat(partes)));
  });
  assert.equal(descarga.status, 200);
  assert.ok(descarga.body.equals(PDF));
  assert.match(descarga.headers['content-disposition'], /^attachment;/);
  assert.match(descarga.headers['content-disposition'], /filename\*=UTF-8''Acta%20de%20reuni%C3%B3n/);
  assert.equal(descarga.headers['x-content-type-options'], 'nosniff');

  const vista = await api(presidente).get(`/archivos/${subida.body.id}/vista`);
  assert.equal(vista.status, 200);
  assert.match(vista.headers['content-disposition'], /^inline;/);
});

test('un nombre repetido se guarda como "nombre (2)"', async () => {
  const primera = await api(presidente).subir(compartido, PDF, 'Presupuesto.pdf');
  const segunda = await api(tesorero).subir(compartido, PDF, 'presupuesto.PDF');
  assert.equal(primera.body.nombre, 'Presupuesto.pdf');
  assert.equal(segunda.status, 201);
  assert.equal(segunda.body.nombre, 'presupuesto (2).PDF');
  assert.equal(segunda.body.renombrado, true);
});

test('rechaza programas por extensión y por contenido, sin dejar nada en disco', async () => {
  for (const [contenido, nombre] of [[PDF, 'virus.exe'], [PDF, 'pagina.html'], [PDF, 'script.JS'], [EXE, 'factura.pdf'], [Buffer.from('#!/bin/sh\nrm -rf /'), 'notas.txt']]) {
    const res = await api(presidente).subir(compartido, contenido, nombre);
    assert.equal(res.status, 400, `${nombre}: ${JSON.stringify(res.body)}`);
  }
  assert.equal((await api(presidente).subir(compartido, Buffer.alloc(0), 'vacio.txt')).status, 400);
  assert.equal(archivosEnTmp(), 0);
});

test('un PDF falso se guarda pero sin vista previa', async () => {
  const res = await api(presidente).subir(personalPresidente, Buffer.from('no soy un pdf'), 'falso.pdf');
  assert.equal(res.status, 201);
  assert.equal(res.body.mime, 'application/octet-stream');
  assert.equal((await api(presidente).get(`/archivos/${res.body.id}/vista`)).status, 400);
});

test('textos, videos y audios se ven en el navegador solo si su contenido es lo que dice la extensión', async () => {
  const mp4 = Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypmp42'), Buffer.alloc(64)]);
  const casos = [
    [Buffer.from('Reunión del martes: traer el presupuesto.\n'), 'notas.txt', 'text/plain', true],
    [Buffer.from('fecha,valor\n2026-12-01,150\n'), 'cuentas.csv', 'text/csv', true],
    [Buffer.from([0x41, 0x00, 0x42]), 'binario.txt', 'application/octet-stream', false],
    [mp4, 'minga.mp4', 'video/mp4', true],
    [Buffer.from('esto no es un video'), 'falso.mp4', 'application/octet-stream', false],
    [Buffer.concat([Buffer.from([0x1a, 0x45, 0xdf, 0xa3]), Buffer.alloc(32)]), 'clip.webm', 'video/webm', true],
    [Buffer.concat([Buffer.from('ID3'), Buffer.alloc(32)]), 'audio.mp3', 'audio/mpeg', true],
    [Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(32)]), 'grabacion.wav', 'audio/wav', true],
    [Buffer.concat([Buffer.from('RIFF'), Buffer.alloc(4), Buffer.from('WAVE'), Buffer.alloc(32)]), 'foto.webp', 'application/octet-stream', false]
  ];
  for (const [contenido, nombre, mime, vistaPrevia] of casos) {
    const res = await api(presidente).subir(personalPresidente, contenido, nombre);
    assert.equal(res.status, 201, `${nombre}: ${JSON.stringify(res.body)}`);
    assert.equal(res.body.mime, mime, nombre);
    assert.equal(res.body.vista_previa, vistaPrevia, nombre);
  }

  const csv = (await api(presidente).get(`/espacios/${personalPresidente}/contenido`)).body.archivos.find((a) => a.nombre === 'cuentas.csv');
  const vista = await api(presidente).get(`/archivos/${csv.id}/vista`);
  assert.equal(vista.status, 200);
  // Como texto plano y aislado: se lee en el navegador en lugar de descargarse, y no puede correr nada.
  assert.equal(vista.headers['content-type'], 'text/plain; charset=utf-8');
  assert.match(vista.headers['content-security-policy'], /sandbox/);
});

test('la vista previa entrega partes del archivo (para adelantar un video o leer el comienzo de un texto)', async () => {
  const texto = Buffer.from('0123456789'.repeat(100));
  const subida = await api(presidente).subir(personalPresidente, texto, 'largo.txt');
  const parte = await api(presidente).get(`/archivos/${subida.body.id}/vista`).set('Range', 'bytes=0-9');
  assert.equal(parte.status, 206);
  assert.equal(parte.text, '0123456789');
  assert.equal(parte.headers['content-range'], `bytes 0-9/${texto.length}`);
});

test('nadie de la directiva puede tocar el espacio personal de otro', async () => {
  const privado = await api(presidente).subir(personalPresidente, PDF, 'privado.pdf');
  assert.equal(privado.status, 201);
  const carpeta = await api(presidente).post(`/espacios/${personalPresidente}/carpetas`, { nombre: 'Personal' });
  assert.equal(carpeta.status, 201);
  const id = privado.body.id;

  const intruso = api(tesorero);
  assert.equal((await intruso.get(`/espacios/${personalPresidente}/contenido`)).status, 404);
  assert.equal((await intruso.get(`/espacios/${personalPresidente}/papelera`)).status, 404);
  assert.equal((await intruso.delete(`/espacios/${personalPresidente}/papelera`)).status, 404);
  assert.equal((await intruso.subir(personalPresidente, PDF, 'colado.pdf')).status, 404);
  assert.equal((await intruso.post(`/espacios/${personalPresidente}/carpetas`, { nombre: 'X' })).status, 404);
  assert.equal((await intruso.get(`/archivos/${id}/descargar`)).status, 404);
  assert.equal((await intruso.get(`/archivos/${id}/vista`)).status, 404);
  assert.equal((await intruso.patch(`/archivos/${id}`, { nombre: 'robado.pdf' })).status, 404);
  assert.equal((await intruso.patch(`/archivos/${id}`, { espacio_id: personalTesorero })).status, 404);
  assert.equal((await intruso.delete(`/archivos/${id}`)).status, 404);
  assert.equal((await intruso.patch(`/carpetas/${carpeta.body.id}`, { nombre: 'Y' })).status, 404);
  assert.equal((await intruso.delete(`/carpetas/${carpeta.body.id}`)).status, 404);

  // Tampoco puede meter sus archivos en el espacio del otro.
  const suyo = await intruso.subir(personalTesorero, PDF, 'mio.pdf');
  assert.equal((await intruso.patch(`/archivos/${suyo.body.id}`, { espacio_id: personalPresidente })).status, 404);

  // Ni verlo en la búsqueda.
  const busqueda = await intruso.get('/buscar?q=privado');
  assert.equal(busqueda.body.archivos.length, 0);
  assert.equal((await api(presidente).get('/buscar?q=privado')).body.archivos.length, 1);
});

test('carpetas: nombres válidos y únicos, mover sin ciclos', async () => {
  const p = api(presidente);
  for (const nombre of ['../x', 'a/b', 'CON', 'com1.txt', 'termina.', '', '   ', 'x'.repeat(151)]) {
    assert.equal((await p.post(`/espacios/${compartido}/carpetas`, { nombre })).status, 400, nombre);
  }
  const actas = await p.post(`/espacios/${compartido}/carpetas`, { nombre: 'Actas' });
  assert.equal(actas.status, 201);
  assert.equal((await p.post(`/espacios/${compartido}/carpetas`, { nombre: 'ACTAS' })).status, 409);
  const anio = await p.post(`/espacios/${compartido}/carpetas`, { nombre: '2026', padre_id: actas.body.id });
  const mes = await p.post(`/espacios/${compartido}/carpetas`, { nombre: 'Diciembre', padre_id: anio.body.id });

  assert.equal((await p.patch(`/carpetas/${actas.body.id}`, { padre_id: actas.body.id })).status, 400);
  assert.equal((await p.patch(`/carpetas/${actas.body.id}`, { padre_id: mes.body.id })).status, 400);

  const contenido = await p.get(`/espacios/${compartido}/contenido?carpeta=${mes.body.id}`);
  assert.deepEqual(contenido.body.ruta.map((r) => r.nombre), ['Actas', '2026', 'Diciembre']);

  // Un archivo y una carpeta no pueden llamarse igual en el mismo lugar.
  await p.subir(compartido, PDF, 'Informe', anio.body.id);
  assert.equal((await p.post(`/espacios/${compartido}/carpetas`, { nombre: 'informe', padre_id: anio.body.id })).status, 409);

  const renombrada = await p.patch(`/carpetas/${mes.body.id}`, { nombre: 'Dic', padre_id: null });
  assert.equal(renombrada.status, 200);
  assert.equal(renombrada.body.padre_id, null);
});

test('pasar una carpeta del espacio personal al compartido mueve todo su contenido', async () => {
  const p = api(presidente);
  const carpeta = await p.post(`/espacios/${personalPresidente}/carpetas`, { nombre: 'Borradores' });
  const sub = await p.post(`/espacios/${personalPresidente}/carpetas`, { nombre: 'Interno', padre_id: carpeta.body.id });
  const archivo = await p.subir(personalPresidente, PDF, 'borrador.pdf', sub.body.id);

  const movida = await p.patch(`/carpetas/${carpeta.body.id}`, { espacio_id: compartido });
  assert.equal(movida.status, 200, JSON.stringify(movida.body));
  assert.equal(movida.body.espacio_id, compartido);

  const enSub = await api(tesorero).get(`/espacios/${compartido}/contenido?carpeta=${sub.body.id}`);
  assert.equal(enSub.status, 200);
  assert.deepEqual(enSub.body.archivos.map((a) => a.id), [archivo.body.id]);
});

test('papelera: eliminar una carpeta, restaurarla con todo y eliminar definitivamente', async () => {
  const p = api(presidente);
  const carpeta = await p.post(`/espacios/${compartido}/carpetas`, { nombre: 'Mingas' });
  const archivo = await p.subir(compartido, PDF, 'lista.pdf', carpeta.body.id);
  const uuid = await uuidDe(archivo.body.id);

  assert.equal((await p.delete(`/carpetas/${carpeta.body.id}`)).status, 204);
  const raiz = await p.get(`/espacios/${compartido}/contenido`);
  assert.ok(!raiz.body.carpetas.some((c) => c.id === carpeta.body.id));
  assert.equal((await p.get(`/archivos/${archivo.body.id}/descargar`)).status, 404);
  assert.equal((await p.subir(compartido, PDF, 'otro.pdf', carpeta.body.id)).status, 404, 'no se sube a una carpeta eliminada');

  const papelera = await api(tesorero).get(`/espacios/${compartido}/papelera`);
  const enPapelera = papelera.body.elementos.find((e) => e.tipo === 'carpeta' && e.id === carpeta.body.id);
  assert.equal(enPapelera.tamano_bytes, PDF.length);
  assert.equal(enPapelera.eliminado_por, 'Juan Pérez');
  assert.ok(!papelera.body.elementos.some((e) => e.tipo === 'archivo' && e.id === archivo.body.id), 'el contenido va con la carpeta');

  // Mientras tanto alguien crea otra carpeta con el mismo nombre: se restaura como "Mingas (2)".
  await p.post(`/espacios/${compartido}/carpetas`, { nombre: 'Mingas' });
  const restaurada = await api(tesorero).post(`/papelera/carpeta/${carpeta.body.id}/restaurar`);
  assert.equal(restaurada.status, 200, JSON.stringify(restaurada.body));
  assert.equal(restaurada.body.nombre, 'Mingas (2)');
  assert.equal((await p.get(`/archivos/${archivo.body.id}/descargar`)).status, 200);

  await p.delete(`/carpetas/${carpeta.body.id}`);
  assert.ok(fs.existsSync(rutaArchivo(uuid)));
  assert.equal((await p.delete(`/papelera/carpeta/${carpeta.body.id}`)).status, 204);
  assert.ok(!fs.existsSync(rutaArchivo(uuid)), 'el contenido se borra del disco');
  const [[{ n }]] = await db.query('SELECT COUNT(*) AS n FROM nube_archivos WHERE id = ?', [archivo.body.id]);
  assert.equal(n, 0);
});

test('un archivo cuya carpeta ya no existe se restaura en la raíz', async () => {
  const p = api(presidente);
  const carpeta = await p.post(`/espacios/${personalPresidente}/carpetas`, { nombre: 'Temporal' });
  const archivo = await p.subir(personalPresidente, PDF, 'suelto.pdf', carpeta.body.id);
  await p.delete(`/archivos/${archivo.body.id}`);
  await p.delete(`/carpetas/${carpeta.body.id}`);
  await p.delete(`/papelera/carpeta/${carpeta.body.id}`);

  const restaurado = await p.post(`/papelera/archivo/${archivo.body.id}/restaurar`);
  assert.equal(restaurado.status, 200, JSON.stringify(restaurado.body));
  assert.equal(restaurado.body.carpeta_id, null);
});

test('la auditoría del espacio personal no guarda nombres de archivos', async () => {
  const subida = await api(tesorero).subir(personalTesorero, PDF, 'secreto-familiar.pdf');
  const [[registro]] = await db.query(
    "SELECT detalle FROM auditoria WHERE entidad = 'nube_archivos' AND entidad_id = ? AND accion = 'SUBIR'",
    [subida.body.id]
  );
  const detalle = typeof registro.detalle === 'string' ? JSON.parse(registro.detalle) : registro.detalle;
  assert.deepEqual(detalle, { espacio: 'PERSONAL' });

  const compartida = await api(tesorero).subir(compartido, PDF, 'balance.pdf');
  const [[otro]] = await db.query(
    "SELECT detalle FROM auditoria WHERE entidad = 'nube_archivos' AND entidad_id = ? AND accion = 'SUBIR'",
    [compartida.body.id]
  );
  const detalleCompartido = typeof otro.detalle === 'string' ? JSON.parse(otro.detalle) : otro.detalle;
  assert.equal(detalleCompartido.nombre, 'balance.pdf');
});

test('todos llenan el mismo total; al pasarse se rechaza con un mensaje claro', async () => {
  const p = api(presidente);
  const antes = (await p.get('/almacenamiento')).body;
  assert.equal(antes.capacidad_bytes, 1024 * KB);
  const sumaDesglose = antes.desglose.reduce((t, e) => t + e.usado_bytes, 0);
  assert.equal(sumaDesglose, antes.usado_bytes);
  assert.ok(antes.desglose.some((e) => e.nombre === 'María Lema'));

  const grande = Buffer.alloc(antes.libre_bytes - 10 * KB, 7);
  assert.equal((await api(tesorero).subir(personalTesorero, grande, 'grande.bin')).status, 201);
  const rechazo = await p.subir(compartido, Buffer.alloc(20 * KB, 1), 'no-cabe.bin');
  assert.equal(rechazo.status, 413);
  assert.match(rechazo.body.message, /libres/);
  assert.equal(archivosEnTmp(), 0);

  // Lo de la papelera sigue ocupando hasta vaciarla.
  const [[{ id }]] = await db.query("SELECT id FROM nube_archivos WHERE nombre = 'grande.bin'");
  await api(tesorero).delete(`/archivos/${id}`);
  assert.equal((await p.subir(compartido, Buffer.alloc(20 * KB, 1), 'no-cabe.bin')).status, 413);
  const vaciado = await api(tesorero).delete(`/espacios/${personalTesorero}/papelera`);
  assert.equal(vaciado.status, 200);
  assert.ok(vaciado.body.archivos_eliminados >= 1);
  assert.equal((await p.subir(compartido, Buffer.alloc(20 * KB, 1), 'ya-cabe.bin')).status, 201);
});

test('el mantenimiento borra lo que venció en la papelera y los temporales viejos', async () => {
  const subida = await api(presidente).subir(compartido, PDF, 'viejo.pdf');
  const uuid = await uuidDe(subida.body.id);
  await api(presidente).delete(`/archivos/${subida.body.id}`);
  await db.query('UPDATE nube_archivos SET eliminado_en = UTC_TIMESTAMP() - INTERVAL 31 DAY WHERE id = ?', [subida.body.id]);

  const temporal = path.join(process.env.NUBE_DIR, 'tmp', 'colgado.part');
  fs.writeFileSync(temporal, 'x');
  const ayer = new Date(Date.now() - 25 * 60 * 60 * 1000);
  fs.utimesSync(temporal, ayer, ayer);

  const resultado = await nubeService.mantenimiento();
  assert.ok(resultado.archivos_purgados >= 1);
  assert.equal(resultado.temporales, 1);
  assert.ok(!fs.existsSync(rutaArchivo(uuid)));
  assert.ok(!fs.existsSync(temporal));
});

test('lista los archivos recientes del compartido, nunca los personales', async () => {
  const res = await api(presidente).get('/recientes?limite=20');
  assert.equal(res.status, 200);
  const [personales] = await db.query("SELECT a.id FROM nube_archivos a JOIN nube_espacios e ON e.id = a.espacio_id WHERE e.tipo = 'PERSONAL'");
  const ids = new Set(personales.map((f) => f.id));
  assert.ok(res.body.length > 0);
  assert.ok(res.body.every((a) => !ids.has(a.id)));
});
