import { withSessionRoute } from '../../../lib/session';

async function logoutHandler(req, res) {
  req.session.destroy();
  res.status(200).json({ ok: true });
}

export default withSessionRoute(logoutHandler);
