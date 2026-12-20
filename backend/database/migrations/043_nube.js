// Nube de la directiva: un espacio COMPARTIDO por toda la directiva y uno PERSONAL por cuenta.
//
// - El contenido de los archivos vive en disco (NUBE_DIR), con el UUID como nombre; aquí solo el árbol lógico.
// - No hay cuotas por persona: el límite es el total del volumen (ver services/nubeService.js).
// - Papelera: eliminar marca `eliminado_en`. Todo lo que se elimina en una misma acción comparte `papelera_grupo`;
//   el elemento que la persona eliminó lleva `papelera_raiz` (es el que se lista en la papelera).
// - Nombres únicos por carpeta entre los elementos no eliminados (sin distinguir mayúsculas, como Windows):
//   MySQL no tiene índices parciales, así que la clave usa columnas generadas que valen NULL en la papelera.
//   Por esas columnas generadas, las claves foráneas de padre_id y carpeta_id no pueden usar ON DELETE SET NULL:
//   al borrar definitivamente, el servicio suelta los vínculos antes (nubeService.purgarGrupo).
module.exports.up = async (db) => {
  await db.query(`CREATE TABLE IF NOT EXISTS nube_espacios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tipo ENUM('COMPARTIDO', 'PERSONAL') NOT NULL,
    cuenta_id BIGINT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_nube_espacios_cuenta (cuenta_id),
    CONSTRAINT fk_nube_espacios_cuenta FOREIGN KEY (cuenta_id) REFERENCES cuentas(id)
  ) ENGINE=InnoDB COMMENT='Espacios de la nube: el compartido de la directiva y uno personal por cuenta'`);

  await db.query(`INSERT INTO nube_espacios (tipo, cuenta_id)
    SELECT 'COMPARTIDO', NULL FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM nube_espacios WHERE tipo = 'COMPARTIDO')`);

  await db.query(`CREATE TABLE IF NOT EXISTS nube_carpetas (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    espacio_id BIGINT NOT NULL,
    padre_id BIGINT NULL,
    nombre VARCHAR(150) NOT NULL,
    creado_por_cuenta_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    eliminado_en DATETIME NULL,
    eliminado_por_cuenta_id BIGINT NULL,
    papelera_grupo CHAR(36) NULL,
    papelera_raiz BOOLEAN NOT NULL DEFAULT FALSE,
    padre_clave BIGINT AS (COALESCE(padre_id, 0)) STORED,
    nombre_activo VARCHAR(150) AS (IF(eliminado_en IS NULL, nombre, NULL)) STORED,
    UNIQUE KEY uq_nube_carpetas_nombre (espacio_id, padre_clave, nombre_activo),
    INDEX idx_nube_carpetas_padre (espacio_id, padre_id),
    INDEX idx_nube_carpetas_papelera (papelera_grupo),
    INDEX idx_nube_carpetas_eliminado (eliminado_en),
    CONSTRAINT fk_nube_carpetas_espacio FOREIGN KEY (espacio_id) REFERENCES nube_espacios(id),
    CONSTRAINT fk_nube_carpetas_padre FOREIGN KEY (padre_id) REFERENCES nube_carpetas(id),
    CONSTRAINT fk_nube_carpetas_creado FOREIGN KEY (creado_por_cuenta_id) REFERENCES cuentas(id),
    CONSTRAINT fk_nube_carpetas_eliminado FOREIGN KEY (eliminado_por_cuenta_id) REFERENCES cuentas(id) ON DELETE SET NULL
  ) ENGINE=InnoDB COMMENT='Carpetas de la nube (árbol lógico; no existen en disco)'`);

  await db.query(`CREATE TABLE IF NOT EXISTS nube_archivos (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    uuid CHAR(36) NOT NULL,
    espacio_id BIGINT NOT NULL,
    carpeta_id BIGINT NULL,
    nombre VARCHAR(150) NOT NULL,
    mime VARCHAR(100) NOT NULL,
    tamano_bytes BIGINT UNSIGNED NOT NULL,
    sha256 CHAR(64) NOT NULL,
    subido_por_cuenta_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    eliminado_en DATETIME NULL,
    eliminado_por_cuenta_id BIGINT NULL,
    papelera_grupo CHAR(36) NULL,
    papelera_raiz BOOLEAN NOT NULL DEFAULT FALSE,
    carpeta_clave BIGINT AS (COALESCE(carpeta_id, 0)) STORED,
    nombre_activo VARCHAR(150) AS (IF(eliminado_en IS NULL, nombre, NULL)) STORED,
    UNIQUE KEY uq_nube_archivos_uuid (uuid),
    UNIQUE KEY uq_nube_archivos_nombre (espacio_id, carpeta_clave, nombre_activo),
    INDEX idx_nube_archivos_carpeta (espacio_id, carpeta_id),
    INDEX idx_nube_archivos_papelera (papelera_grupo),
    INDEX idx_nube_archivos_eliminado (eliminado_en),
    INDEX idx_nube_archivos_recientes (espacio_id, created_at),
    CONSTRAINT fk_nube_archivos_espacio FOREIGN KEY (espacio_id) REFERENCES nube_espacios(id),
    CONSTRAINT fk_nube_archivos_carpeta FOREIGN KEY (carpeta_id) REFERENCES nube_carpetas(id),
    CONSTRAINT fk_nube_archivos_subido FOREIGN KEY (subido_por_cuenta_id) REFERENCES cuentas(id),
    CONSTRAINT fk_nube_archivos_eliminado FOREIGN KEY (eliminado_por_cuenta_id) REFERENCES cuentas(id) ON DELETE SET NULL
  ) ENGINE=InnoDB COMMENT='Archivos de la nube; el contenido está en NUBE_DIR con el uuid como nombre'`);
};
