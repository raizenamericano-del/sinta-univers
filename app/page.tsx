import { RootShell } from '@/components/RootShell';
import { isAuthenticated } from '@/lib/session';

export const dynamic = 'force-dynamic';

export default async function Page() {
  const authed = await isAuthenticated();
  return <RootShell initialAuthed={authed} />;
}
