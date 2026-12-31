'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { SettingsProvider } from '@/lib/settings';
import { PinGate } from './PinGate';
import { Experience } from './Experience';

export function RootShell({ initialAuthed }: { initialAuthed: boolean }) {
  const [authed, setAuthed] = useState(initialAuthed);
  const router = useRouter();

  return (
    <SettingsProvider>
      {authed ? (
        <Experience />
      ) : (
        <PinGate
          onUnlocked={() => {
            setAuthed(true);
            router.refresh();
          }}
        />
      )}
    </SettingsProvider>
  );
}
