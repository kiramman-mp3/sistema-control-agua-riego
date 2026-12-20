/**
 * Utilidades para mostrar archivos de la nube: tamaño legible e icono según el tipo.
 * El tamaño usa punto decimal, como el resto del sistema ($8,301.00).
 */

const UNIDADES = ['bytes', 'KB', 'MB', 'GB', 'TB'];

/** 0 → "0 bytes", 1536 → "1.5 KB", 22 GB → "22 GB". */
export function formatearBytes(bytes: number | null | undefined): string {
  let valor = Number(bytes) || 0;
  if (valor < 0) valor = 0;
  let i = 0;
  while (valor >= 1024 && i < UNIDADES.length - 1) {
    valor /= 1024;
    i += 1;
  }
  const decimales = i === 0 || valor >= 100 ? 0 : 1;
  const texto = valor.toLocaleString('en-US', {
    maximumFractionDigits: decimales,
    minimumFractionDigits: 0,
  });
  return `${texto} ${UNIDADES[i]}`;
}

/** Extensión en minúsculas sin el punto ("" si no tiene). */
export function extension(nombre: string): string {
  const punto = nombre.lastIndexOf('.');
  return punto > 0 ? nombre.slice(punto + 1).toLowerCase() : '';
}

const ICONOS: [string[], string][] = [
  [['pdf'], 'ri-file-pdf-2-line'],
  [['doc', 'docx', 'odt', 'rtf'], 'ri-file-word-2-line'],
  [['xls', 'xlsx', 'ods', 'csv'], 'ri-file-excel-2-line'],
  [['ppt', 'pptx', 'odp'], 'ri-file-ppt-2-line'],
  [['png', 'jpg', 'jpeg', 'gif', 'webp', 'heic'], 'ri-image-line'],
  [['mp3', 'm4a', 'ogg', 'opus', 'wav'], 'ri-music-2-line'],
  [['mp4', 'm4v', 'mov', '3gp', 'webm'], 'ri-film-line'],
  [['zip', 'rar', '7z'], 'ri-file-zip-line'],
  [['txt', 'log', 'md', 'json'], 'ri-file-text-line'],
];

export type TipoVista = 'pdf' | 'imagen' | 'video' | 'audio' | 'texto';

/** Cómo se muestra en el navegador un archivo con vista previa, según el tipo que confirmó el servidor. */
export function tipoVista(mime: string): TipoVista {
  if (mime === 'application/pdf') return 'pdf';
  if (mime.startsWith('image/')) return 'imagen';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  return 'texto';
}

/**
 * Lee un texto que puede venir en UTF-8 o, si lo guardó un programa antiguo de Windows, en Windows-1252
 * (así las tildes y la ñ se ven bien en los dos casos). `cortado`: el texto es solo el comienzo del archivo,
 * y su último carácter puede haber quedado partido.
 */
export function decodificarTexto(datos: ArrayBuffer, cortado = false): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(datos, { stream: cortado });
  } catch {
    return new TextDecoder('windows-1252').decode(datos);
  }
}

/** Icono de Remix Icon para un nombre de archivo. */
export function iconoArchivo(nombre: string): string {
  const ext = extension(nombre);
  return ICONOS.find(([lista]) => lista.includes(ext))?.[1] ?? 'ri-file-line';
}

const BLOQUEADAS = new Set([
  'exe',
  'dll',
  'com',
  'scr',
  'pif',
  'cpl',
  'msi',
  'msp',
  'mst',
  'bat',
  'cmd',
  'ps1',
  'psm1',
  'psd1',
  'vbs',
  'vbe',
  'js',
  'jse',
  'mjs',
  'wsf',
  'wsh',
  'hta',
  'jar',
  'lnk',
  'reg',
  'scf',
  'inf',
  'gadget',
  'application',
  'appx',
  'msix',
  'sh',
  'bash',
  'php',
  'phtml',
  'html',
  'htm',
  'xhtml',
  'shtml',
  'svg',
  'svgz',
  'xht',
  'mht',
  'mhtml',
]);

/** Las mismas extensiones que rechaza el servidor: se avisa antes de subir. */
export function extensionBloqueada(nombre: string): boolean {
  return BLOQUEADAS.has(extension(nombre));
}

const PROHIBIDOS = /[<>:"/\\|?*]/;
const RESERVADOS = /^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\..*)?$/i;

/**
 * Las mismas reglas de nombres que el servidor (las de Windows). Devuelve el problema o null.
 * Se usa en los diálogos de nueva carpeta y renombrar para avisar sin esperar a la API.
 */
export function problemaNombre(nombre: string, que = 'El nombre'): string | null {
  const limpio = nombre.trim();
  if (!limpio) return `${que} es obligatorio.`;
  if (limpio.length > 150) return `${que} admite hasta 150 caracteres.`;
  if (PROHIBIDOS.test(limpio)) return `${que} no puede contener < > : " / \\ | ? *`;
  if (limpio === '.' || limpio === '..' || /[. ]$/.test(limpio)) {
    return `${que} no puede terminar en punto.`;
  }
  if (RESERVADOS.test(limpio))
    return `${que} no puede ser un nombre reservado de Windows (CON, PRN, AUX…).`;
  return null;
}
