import {
  decodificarTexto,
  extensionBloqueada,
  formatearBytes,
  iconoArchivo,
  problemaNombre,
  tipoVista,
} from './archivos';

describe('formatearBytes', () => {
  it('elige la unidad y usa punto decimal', () => {
    expect(formatearBytes(0)).toBe('0 bytes');
    expect(formatearBytes(512)).toBe('512 bytes');
    expect(formatearBytes(1536)).toBe('1.5 KB');
    expect(formatearBytes(1024 * 1024)).toBe('1 MB');
    expect(formatearBytes(21.7 * 1024 ** 3)).toBe('21.7 GB');
    expect(formatearBytes(150 * 1024 ** 3)).toBe('150 GB');
  });

  it('tolera valores vacíos o negativos', () => {
    expect(formatearBytes(null)).toBe('0 bytes');
    expect(formatearBytes(-5)).toBe('0 bytes');
  });
});

describe('iconoArchivo', () => {
  it('elige el icono por extensión sin distinguir mayúsculas', () => {
    expect(iconoArchivo('Acta.PDF')).toBe('ri-file-pdf-2-line');
    expect(iconoArchivo('presupuesto.xlsx')).toBe('ri-file-excel-2-line');
    expect(iconoArchivo('foto.jpeg')).toBe('ri-image-line');
    expect(iconoArchivo('sin-extension')).toBe('ri-file-line');
  });
});

describe('reglas de archivos', () => {
  it('bloquea programas y páginas web como el servidor', () => {
    expect(extensionBloqueada('instalador.EXE')).toBe(true);
    expect(extensionBloqueada('pagina.html')).toBe(true);
    expect(extensionBloqueada('acta.pdf')).toBe(false);
  });

  it('valida los nombres con las reglas de Windows', () => {
    expect(problemaNombre('Actas 2026')).toBeNull();
    expect(problemaNombre('  ')).toMatch(/obligatorio/);
    expect(problemaNombre('a/b')).toMatch(/no puede contener/);
    expect(problemaNombre('CON')).toMatch(/reservado/);
    expect(problemaNombre('final.')).toMatch(/punto/);
    expect(problemaNombre('x'.repeat(151))).toMatch(/150/);
  });
});

describe('tipoVista', () => {
  it('elige cómo mostrar cada tipo con vista previa', () => {
    expect(tipoVista('application/pdf')).toBe('pdf');
    expect(tipoVista('image/jpeg')).toBe('imagen');
    expect(tipoVista('video/mp4')).toBe('video');
    expect(tipoVista('audio/mpeg')).toBe('audio');
    expect(tipoVista('text/csv')).toBe('texto');
    expect(tipoVista('application/json')).toBe('texto');
  });
});

describe('decodificarTexto', () => {
  const bytes = (...valores: number[]) => new Uint8Array(valores).buffer;

  it('lee UTF-8 y, si no lo es, Windows-1252 (archivos de programas antiguos)', () => {
    expect(decodificarTexto(new TextEncoder().encode('Año de la minga').buffer)).toBe(
      'Año de la minga',
    );
    // "Año" guardado por el Bloc de notas antiguo: la ñ es un solo byte (0xF1).
    expect(decodificarTexto(bytes(0x41, 0xf1, 0x6f))).toBe('Año');
  });

  it('un texto cortado a la mitad de una letra sigue leyéndose como UTF-8', () => {
    const completo = new TextEncoder().encode('canción');
    const cortado = completo.slice(0, completo.length - 2).buffer; // la "ó" queda partida
    expect(decodificarTexto(cortado, true)).toBe('canci');
  });
});
