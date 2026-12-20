import { extensionBloqueada, formatearBytes, iconoArchivo, problemaNombre } from './archivos';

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
