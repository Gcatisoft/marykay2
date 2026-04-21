import bcrypt from 'bcryptjs';
import { supabase } from '../../../lib/supabase';
import { withSessionRoute } from '../../../lib/session';

async function loginHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Completá todos los campos.' });
  }

  const { data: user, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('email', email.toLowerCase().trim())
    .eq('activo', true)
    .single();

  if (error || !user) {
    return res.status(401).json({ error: 'Email o contraseña incorrectos.' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'Email o contraseña incorrectos.' });
  }

  req.session.user = { id: user.id, nombre: user.nombre, email: user.email };
  await req.session.save();

  res.status(200).json({ ok: true });
}

export default withSessionRoute(loginHandler);
