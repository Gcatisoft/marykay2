import { supabase } from '../../../lib/supabase';
import { withSessionRoute } from '../../../lib/session';
import { buildClienteData, saveRelaciones } from './index';

async function handler(req, res) {
  const user = req.session.user;
  if (!user) return res.status(401).json({ error: 'No autorizado' });

  const { id } = req.query;

  // GET - obtener cliente con relaciones
  if (req.method === 'GET') {
    const { data: cliente, error } = await supabase
      .from('clientes').select('*').eq('id', id).eq('usuario_id', user.id).single();
    if (error || !cliente) return res.status(404).json({ error: 'No encontrado' });

    const [{ data: referencias }, { data: seguimientos }, { data: productos }] = await Promise.all([
      supabase.from('referencias').select('*').eq('cliente_id', id),
      supabase.from('seguimientos').select('*').eq('cliente_id', id),
      supabase.from('productos_entregados').select('*').eq('cliente_id', id),
    ]);

    return res.status(200).json({ cliente, referencias: referencias || [], seguimientos: seguimientos || [], productos: productos || [] });
  }

  // PUT - actualizar cliente
  if (req.method === 'PUT') {
    const body = req.body;
    const clienteData = buildClienteData(body, user.id);
    delete clienteData.usuario_id;

    const { error } = await supabase
      .from('clientes').update(clienteData).eq('id', id).eq('usuario_id', user.id);
    if (error) return res.status(500).json({ error: error.message });

    // Borrar y reinsertar relaciones
    await Promise.all([
      supabase.from('referencias').delete().eq('cliente_id', id),
      supabase.from('seguimientos').delete().eq('cliente_id', id),
      supabase.from('productos_entregados').delete().eq('cliente_id', id),
    ]);
    await saveRelaciones(body, id);

    return res.status(200).json({ ok: true });
  }

  // DELETE - eliminar cliente
  if (req.method === 'DELETE') {
    await supabase.from('clientes').delete().eq('id', id).eq('usuario_id', user.id);
    return res.status(200).json({ ok: true });
  }

  res.status(405).end();
}

export default withSessionRoute(handler);
