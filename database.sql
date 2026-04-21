-- ============================================
-- ESQUEMA DE BASE DE DATOS - MARY KAY SYSTEM
-- Ejecutar en Supabase SQL Editor
-- ============================================

-- Tabla de usuarios (consultoras Mary Kay)
CREATE TABLE IF NOT EXISTS usuarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  rol VARCHAR(20) DEFAULT 'consultora',
  activo BOOLEAN DEFAULT true,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla principal de clientes (perfil de belleza)
CREATE TABLE IF NOT EXISTS clientes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,

  -- Datos personales
  nombre_apellido VARCHAR(150),
  whatsapp VARCHAR(30),
  redes_sociales VARCHAR(100),
  anfitriona VARCHAR(100),
  direccion TEXT,
  edad INTEGER,
  provincia_ciudad VARCHAR(100),
  email VARCHAR(150),
  cumpleanos DATE,

  -- Rutina de limpieza
  tiene_rutina_limpieza BOOLEAN,
  reacciones_adversas TEXT,
  productos_actuales TEXT,

  -- Tipo de piel
  tipo_piel VARCHAR(20) CHECK (tipo_piel IN ('seca','normal','combinada','grasa','sensible')),

  -- Necesidades (array de strings)
  necesidades TEXT[],

  -- Acabado preferido
  acabado_maquillaje VARCHAR(20) CHECK (acabado_maquillaje IN ('mate','natural','luminosa')),

  -- Próximo encuentro
  proximo_encuentro_tema VARCHAR(50),
  proximo_encuentro_dia DATE,
  proximo_encuentro_hora TIME,

  -- Observaciones generales
  notas TEXT,

  -- Metadata
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de referencias (personas para compartir experiencia)
CREATE TABLE IF NOT EXISTS referencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  tipo VARCHAR(20) CHECK (tipo IN ('belleza','negocio')),
  nombre VARCHAR(150),
  telefono VARCHAR(30),
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de seguimiento 2-2-2
CREATE TABLE IF NOT EXISTS seguimientos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  tipo VARCHAR(20) CHECK (tipo IN ('2_dias','2_semanas','2_meses')),
  fecha DATE,
  producto TEXT,
  completado BOOLEAN DEFAULT false,
  comentarios TEXT,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla de productos entregados
CREATE TABLE IF NOT EXISTS productos_entregados (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID REFERENCES clientes(id) ON DELETE CASCADE,
  fecha DATE,
  producto TEXT NOT NULL,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para mejor performance
CREATE INDEX IF NOT EXISTS idx_clientes_usuario ON clientes(usuario_id);
CREATE INDEX IF NOT EXISTS idx_referencias_cliente ON referencias(cliente_id);
CREATE INDEX IF NOT EXISTS idx_seguimientos_cliente ON seguimientos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_productos_cliente ON productos_entregados(cliente_id);

-- Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.actualizado_en = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_clientes_updated
  BEFORE UPDATE ON clientes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER trigger_usuarios_updated
  BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- RLS (Row Level Security) - Cada consultora solo ve sus clientes
ALTER TABLE clientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE referencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE seguimientos ENABLE ROW LEVEL SECURITY;
ALTER TABLE productos_entregados ENABLE ROW LEVEL SECURITY;
