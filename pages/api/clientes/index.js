import { supabase } from '../../../lib/supabase';
import { withSessionRoute } from '../../../lib/session';

async function handler(req, res) {
  const user = req.session.user;
  if (!user) return res.status(401).json({ error: 'No autorizado' });

  // GET - listar clientes
  if (req.method === 'GET') {
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('usuario_id', user.id)
      .order('creado_en', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });
    return res.status(200).json(data);
  }

  // POST - crear cliente
  if (req.method === 'POST') {
    const body = req.body;
    const clienteData = buildClienteData(body, user.id);

    const { data: cliente, error } = await supabase
      .from('clientes').insert(clienteData).select().single();

    if (error) return res.status(500).json({ error: error.message });

    await saveRelaciones(body, cliente.id);
    return res.status(200).json(cliente);
  }

  res.status(405).end();
}

export function buildClienteData(body, userId) {
  return {
    usuario_id: userId,
    nombre_apellido: body.nombre_apellido || null,
    whatsapp: body.whatsapp || null,
    redes_sociales: body.redes_sociales || null,
    anfitriona: body.anfitriona || null,
    direccion: body.direccion || null,
    edad: body.edad ? parseInt(body.edad) : null,
    provincia_ciudad: body.provincia_ciudad || null,
    email: body.email || null,
    cumpleanos: body.cumpleanos || null,
    tiene_rutina_limpieza: body.tiene_rutina_limpieza === 'si' ? true : body.tiene_rutina_limpieza === 'no' ? false : null,
    reacciones_adversas: body.reacciones_adversas || null,
    productos_actuales: body.productos_actuales || null,
    tipo_piel: body.tipo_piel || null,
    necesidades: body.necesidades ? (Array.isArray(body.necesidades) ? body.necesidades : [body.necesidades]) : [],
    acabado_maquillaje: body.acabado_maquillaje || null,
    proximo_encuentro_tema: body.proximo_encuentro_tema || null,
    proximo_encuentro_dia: body.proximo_encuentro_dia || null,
    proximo_encuentro_hora: body.proximo_encuentro_hora || null,
    notas: body.notas || null,
  };
}

export async function saveRelaciones(body, clienteId) {
  // Referencias belleza
  await saveRefs(body, clienteId, 'belleza');
  await saveRefs(body, clienteId, 'negocio');

  // Seguimientos
  const tipos = ['2_dias', '2_semanas', '2_meses'];
  const segs = [];
  for (const tipo of tipos) {
    const fecha = body[`seg_${tipo}_fecha`];
    const producto = body[`seg_${tipo}_producto`];
    if (fecha || producto) segs.push({ cliente_id: clienteId, tipo, fecha: fecha || null, producto: producto || null });
  }
  if (segs.length) await supabase.from('seguimientos').insert(segs);

  // Productos
  const fechas = [].concat(body['prod_fecha'] || []);
  const prods = [].concat(body['prod_nombre'] || []);
  const prodRows = [];
  for (let i = 0; i < prods.length; i++) {
    if (prods[i]?.trim()) prodRows.push({ cliente_id: clienteId, fecha: fechas[i] || null, producto: prods[i].trim() });
  }
  if (prodRows.length) await supabase.from('productos_entregados').insert(prodRows);
}

async function saveRefs(body, clienteId, tipo) {
  const prefix = tipo === 'belleza' ? 'ref_belleza' : 'ref_negocio';
  const nombres = [].concat(body[`${prefix}_nombre`] || []);
  const tels = [].concat(body[`${prefix}_tel`] || []);
  const rows = [];
  for (let i = 0; i < nombres.length; i++) {
    if (nombres[i]?.trim()) rows.push({ cliente_id: clienteId, tipo, nombre: nombres[i].trim(), telefono: tels[i] || null });
  }
  if (rows.length) await supabase.from('referencias').insert(rows);
}

export default withSessionRoute(handler);
