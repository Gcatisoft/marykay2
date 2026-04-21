import bcrypt from 'bcryptjs';
import { supabase } from '../../../lib/supabase';
import { withSessionRoute } from '../../../lib/session';

async function registerHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { nombre, email, password, confirmPassword } = req.body;

  if (!nombre || !email || !password || !confirmPassword)
    return res.status(400).json({ error: 'Completá todos los campos.' });

  if (password !== confirmPassword)
    return res.status(400).json({ error: 'Las contraseñas no coinciden.' });

  if (password.length < 6)
    return res.status(400).json({ error: 'Mínimo 6 caracteres.' });

  const { data: existing } = await supabase
    .from('usuarios').select('id').eq('email', email.toLowerCase().trim()).single();

  if (existing)
    return res.status(400).json({ error: 'Este email ya está registrado.' });

  const password_hash = await bcrypt.hash(password, 10);

  const { error } = await supabase.from('usuarios').insert({
    nombre: nombre.trim(),
    email: email.toLowerCase().trim(),
    password_hash,
  });

  if (error) return res.status(500).json({ error: 'Error al crear cuenta.' });

  res.status(200).json({ ok: true });
}

export default withSessionRoute(registerHandler);
