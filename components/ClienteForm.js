import { useState } from 'react';

const NECESIDADES = [
  'Pigmentación', 'Sensibilidad', 'Poros y Puntos Negros', 'Hidratación Extra',
  'Shock de Rejuvenecimiento', 'Exfoliación Profunda', 'Arrugas y Líneas de Expresión',
  'Ojeras e Hinchazón en área de ojos', 'Oxigenación Profunda', 'Imperfecciones'
];

const SKIN_TYPES = [
  { value: 'seca', emoji: '🏜️', name: 'Seca', desc: 'Señales de aspereza, poros casi invisibles' },
  { value: 'normal', emoji: '✨', name: 'Normal', desc: 'Piel suave, poros ligeramente visibles' },
  { value: 'combinada', emoji: '🌗', name: 'Combinada', desc: 'Con brillo en Zona T' },
  { value: 'grasa', emoji: '💧', name: 'Grasa', desc: 'Poros muy visibles, brillo frecuente' },
  { value: 'sensible', emoji: '🌸', name: 'Sensible', desc: 'Piel delicada, reactiva a productos' },
];

export default function ClienteForm({ inicial = {}, referencias = [], seguimientos = [], productos = [], onSubmit, loading, error }) {
  const [tipoPiel, setTipoPiel] = useState(inicial.tipo_piel || '');
  const [necesidades, setNecesidades] = useState(inicial.necesidades || []);
  const [refsBelleza, setRefsBelleza] = useState(
    referencias.filter(r => r.tipo === 'belleza').length
      ? referencias.filter(r => r.tipo === 'belleza')
      : [{ nombre: '', telefono: '' }]
  );
  const [refsNegocio, setRefsNegocio] = useState(
    referencias.filter(r => r.tipo === 'negocio').length
      ? referencias.filter(r => r.tipo === 'negocio')
      : [{ nombre: '', telefono: '' }]
  );
  const [prods, setProds] = useState(
    productos.length ? productos : [{ fecha: '', producto: '' }]
  );

  const seg = (tipo) => seguimientos.find(s => s.tipo === tipo) || {};

  function toggleNecesidad(n) {
    setNecesidades(prev => prev.includes(n) ? prev.filter(x => x !== n) : [...prev, n]);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = Object.fromEntries(fd.entries());
    // Necesidades como array
    data.necesidades = necesidades;
    // Referencias
    data.ref_belleza_nombre = refsBelleza.map(r => r.nombre);
    data.ref_belleza_tel = refsBelleza.map(r => r.telefono);
    data.ref_negocio_nombre = refsNegocio.map(r => r.nombre);
    data.ref_negocio_tel = refsNegocio.map(r => r.telefono);
    // Productos
    data.prod_fecha = prods.map(p => p.fecha);
    data.prod_nombre = prods.map(p => p.producto);
    onSubmit(data);
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="alert alert-error">⚠️ {error}</div>}

      {/* DATOS PERSONALES */}
      <div className="form-section">
        <div className="form-section-title">👤 Datos Personales</div>
        <div className="form-grid">
          <div className="form-group">
            <label>Nombre y Apellido</label>
            <input type="text" name="nombre_apellido" className="form-control" defaultValue={inicial.nombre_apellido || ''} placeholder="Ej: Ana García" />
          </div>
          <div className="form-group">
            <label>WhatsApp</label>
            <input type="text" name="whatsapp" className="form-control" defaultValue={inicial.whatsapp || ''} placeholder="+54 9 351 000 0000" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" name="email" className="form-control" defaultValue={inicial.email || ''} placeholder="email@ejemplo.com" />
          </div>
          <div className="form-group">
            <label>Redes Sociales</label>
            <input type="text" name="redes_sociales" className="form-control" defaultValue={inicial.redes_sociales || ''} placeholder="@usuario" />
          </div>
          <div className="form-group">
            <label>Anfitriona</label>
            <input type="text" name="anfitriona" className="form-control" defaultValue={inicial.anfitriona || ''} />
          </div>
          <div className="form-group">
            <label>Cumpleaños</label>
            <input type="date" name="cumpleanos" className="form-control" defaultValue={inicial.cumpleanos ? inicial.cumpleanos.substring(0, 10) : ''} />
          </div>
          <div className="form-group">
            <label>Edad</label>
            <input type="number" name="edad" className="form-control" defaultValue={inicial.edad || ''} min="1" max="120" />
          </div>
          <div className="form-group">
            <label>Provincia / Ciudad</label>
            <input type="text" name="provincia_ciudad" className="form-control" defaultValue={inicial.provincia_ciudad || ''} placeholder="Córdoba" />
          </div>
          <div className="form-group" style={{ gridColumn: '1/-1' }}>
            <label>Dirección</label>
            <input type="text" name="direccion" className="form-control" defaultValue={inicial.direccion || ''} placeholder="Calle, número, barrio" />
          </div>
        </div>
      </div>

      {/* RUTINA */}
      <div className="form-section">
        <div className="form-section-title">🧴 Rutina de Limpieza y Humectación</div>
        <div className="form-group">
          <label>¿Realizás rutina de limpieza y humectación para tu rostro?</label>
          <div className="radio-row">
            <label className="radio-btn">
              <input type="radio" name="tiene_rutina_limpieza" value="si" defaultChecked={inicial.tiene_rutina_limpieza === true} /> Sí
            </label>
            <label className="radio-btn">
              <input type="radio" name="tiene_rutina_limpieza" value="no" defaultChecked={inicial.tiene_rutina_limpieza === false} /> No
            </label>
          </div>
        </div>
        <div className="form-grid">
          <div className="form-group">
            <label>Reacciones Adversas</label>
            <textarea name="reacciones_adversas" className="form-control" defaultValue={inicial.reacciones_adversas || ''} />
          </div>
          <div className="form-group">
            <label>Productos que utilizás actualmente</label>
            <textarea name="productos_actuales" className="form-control" defaultValue={inicial.productos_actuales || ''} />
          </div>
        </div>
      </div>

      {/* TIPO DE PIEL */}
      <div className="form-section">
        <div className="form-section-title">✨ Descubrí tu Piel</div>
        <label style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--gray-600)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
          ¿Cómo sentís tu piel cerca del mediodía?
        </label>
        <div className="skin-type-grid" style={{ marginTop: 12 }}>
          {SKIN_TYPES.map(skin => (
            <div
              key={skin.value}
              className={`skin-card ${tipoPiel === skin.value ? 'selected' : ''}`}
              onClick={() => setTipoPiel(skin.value)}
            >
              <input type="hidden" name="tipo_piel" value={tipoPiel} />
              <span className="skin-emoji">{skin.emoji}</span>
              <div className="skin-name">{skin.name}</div>
              <div className="skin-desc">{skin.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* NECESIDADES */}
      <div className="form-section">
        <div className="form-section-title">💄 ¿Cuáles son tus Necesidades?</div>
        <div className="checkbox-grid">
          {NECESIDADES.map(n => (
            <label key={n} className="checkbox-item">
              <input
                type="checkbox"
                checked={necesidades.includes(n)}
                onChange={() => toggleNecesidad(n)}
              />
              {n}
            </label>
          ))}
        </div>
      </div>

      {/* ACABADO */}
      <div className="form-section">
        <div className="form-section-title">💋 Acabado de Base de Maquillaje Preferido</div>
        <div className="radio-row">
          {['mate', 'natural', 'luminosa'].map(a => (
            <label key={a} className="radio-btn">
              <input type="radio" name="acabado_maquillaje" value={a} defaultChecked={inicial.acabado_maquillaje === a} />
              {a === 'mate' ? '🌑 Mate' : a === 'natural' ? '🌿 Natural' : '✨ Luminosa'}
            </label>
          ))}
        </div>
      </div>

      {/* PRÓXIMO ENCUENTRO */}
      <div className="form-section">
        <div className="form-section-title">📅 Próximo Encuentro</div>
        <div className="form-grid">
          <div className="form-group">
            <label>Tema del Encuentro</label>
            <select name="proximo_encuentro_tema" className="form-control" defaultValue={inicial.proximo_encuentro_tema || ''}>
              <option value="">— Seleccionar —</option>
              <option value="cuidado_piel">Cuidado de la Piel</option>
              <option value="fragancias">Fragancias y Cuidado del Cuerpo</option>
              <option value="color">Color</option>
              <option value="negocio">La Oportunidad de Negocio</option>
            </select>
          </div>
          <div className="form-group">
            <label>Fecha</label>
            <input type="date" name="proximo_encuentro_dia" className="form-control" defaultValue={inicial.proximo_encuentro_dia ? inicial.proximo_encuentro_dia.substring(0, 10) : ''} />
          </div>
          <div className="form-group">
            <label>Hora</label>
            <input type="time" name="proximo_encuentro_hora" className="form-control" defaultValue={inicial.proximo_encuentro_hora ? inicial.proximo_encuentro_hora.substring(0, 5) : ''} />
          </div>
        </div>
      </div>

      {/* REFERENCIAS BELLEZA */}
      <div className="form-section">
        <div className="form-section-title">💝 Compartir Experiencia de Belleza</div>
        {refsBelleza.map((r, i) => (
          <div key={i} className="dynamic-row">
            <div className="form-group"><label>Nombre</label>
              <input type="text" className="form-control" value={r.nombre} placeholder="Nombre"
                onChange={e => setRefsBelleza(prev => prev.map((x, j) => j === i ? { ...x, nombre: e.target.value } : x))} />
            </div>
            <div className="form-group"><label>Teléfono</label>
              <input type="text" className="form-control" value={r.telefono} placeholder="Teléfono"
                onChange={e => setRefsBelleza(prev => prev.map((x, j) => j === i ? { ...x, telefono: e.target.value } : x))} />
            </div>
            <button type="button" className="btn-remove" onClick={() => setRefsBelleza(prev => prev.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn-add" onClick={() => setRefsBelleza(prev => [...prev, { nombre: '', telefono: '' }])}>+ Agregar persona</button>
      </div>

      {/* REFERENCIAS NEGOCIO */}
      <div className="form-section">
        <div className="form-section-title">💼 Interesadas en la Oportunidad de Negocio</div>
        {refsNegocio.map((r, i) => (
          <div key={i} className="dynamic-row">
            <div className="form-group"><label>Nombre</label>
              <input type="text" className="form-control" value={r.nombre} placeholder="Nombre"
                onChange={e => setRefsNegocio(prev => prev.map((x, j) => j === i ? { ...x, nombre: e.target.value } : x))} />
            </div>
            <div className="form-group"><label>Teléfono</label>
              <input type="text" className="form-control" value={r.telefono} placeholder="Teléfono"
                onChange={e => setRefsNegocio(prev => prev.map((x, j) => j === i ? { ...x, telefono: e.target.value } : x))} />
            </div>
            <button type="button" className="btn-remove" onClick={() => setRefsNegocio(prev => prev.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn-add" onClick={() => setRefsNegocio(prev => [...prev, { nombre: '', telefono: '' }])}>+ Agregar persona</button>
      </div>

      {/* SEGUIMIENTO 2-2-2 */}
      <div className="form-section">
        <div className="form-section-title">📋 Seguimiento 2-2-2</div>
        <div className="seguimiento-grid">
          {[['2_dias', '2 Días'], ['2_semanas', '2 Semanas'], ['2_meses', '2 Meses']].map(([tipo, label]) => (
            <>
              <span key={tipo + 'l'} className="seg-label">{label}</span>
              <div key={tipo + 'f'} className="form-group" style={{ margin: 0 }}>
                <input type="date" name={`seg_${tipo}_fecha`} className="form-control" defaultValue={seg(tipo).fecha ? seg(tipo).fecha.substring(0, 10) : ''} />
              </div>
              <div key={tipo + 'p'} className="form-group" style={{ margin: 0 }}>
                <input type="text" name={`seg_${tipo}_producto`} className="form-control" placeholder="Producto / Comentario" defaultValue={seg(tipo).producto || ''} />
              </div>
            </>
          ))}
        </div>
      </div>

      {/* PRODUCTOS ENTREGADOS */}
      <div className="form-section">
        <div className="form-section-title">🎀 Productos Entregados a Clienta</div>
        {prods.map((p, i) => (
          <div key={i} className="dynamic-row">
            <div className="form-group"><label>Fecha</label>
              <input type="date" className="form-control" value={p.fecha}
                onChange={e => setProds(prev => prev.map((x, j) => j === i ? { ...x, fecha: e.target.value } : x))} />
            </div>
            <div className="form-group"><label>Producto</label>
              <input type="text" className="form-control" value={p.producto} placeholder="Nombre del producto"
                onChange={e => setProds(prev => prev.map((x, j) => j === i ? { ...x, producto: e.target.value } : x))} />
            </div>
            <button type="button" className="btn-remove" onClick={() => setProds(prev => prev.filter((_, j) => j !== i))}>✕</button>
          </div>
        ))}
        <button type="button" className="btn-add" onClick={() => setProds(prev => [...prev, { fecha: '', producto: '' }])}>+ Agregar producto</button>
      </div>

      {/* NOTAS */}
      <div className="form-section">
        <div className="form-section-title">📝 Notas y Observaciones</div>
        <div className="form-group">
          <textarea name="notas" className="form-control" rows="4" placeholder="Notas adicionales..." defaultValue={inicial.notas || ''} />
        </div>
      </div>

      {/* SUBMIT */}
      <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginBottom: 40 }}>
        <a href="/dashboard" className="btn btn-outline">Cancelar</a>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? '⏳ Guardando...' : '🌸 Guardar Clienta'}
        </button>
      </div>
    </form>
  );
}
