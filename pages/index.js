import { withSessionSsr } from '../lib/session';

export default function Home() {
  return null;
}

export const getServerSideProps = withSessionSsr(async ({ req, res }) => {
  if (req.session.user) {
    return { redirect: { destination: '/dashboard', permanent: false } };
  }
  return { redirect: { destination: '/login', permanent: false } };
});
