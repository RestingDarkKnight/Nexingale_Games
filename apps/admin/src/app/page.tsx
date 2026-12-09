import { ENGINE_VERSION } from '@trading-arena/engine';

import { ADMIN_SECTIONS } from '@/lib/sections';

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-semibold">Trading Arena Admin</h1>
      <p className="mt-2 text-slate-600">
        Scaffold only. Sign-in, MFA and the admin API come in later work.
      </p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {ADMIN_SECTIONS.map((section) => (
          <li key={section.id} className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-medium">{section.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{section.description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-xs text-slate-400">engine {ENGINE_VERSION}</p>
    </main>
  );
}
