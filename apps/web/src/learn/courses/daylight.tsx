/** Light or dark for the course pages. The choice stays on this device. */
import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

const KEY = 'nexingale.courses.light.v1';
const load = () => {
  try {
    return localStorage.getItem(KEY) !== 'dark';
  } catch {
    return true;
  }
};

export function Daylight() {
  const [light, setLight] = useState(load);
  useEffect(() => {
    document.documentElement.classList.toggle('paper', light);
    try {
      localStorage.setItem(KEY, light ? 'light' : 'dark');
    } catch {
      // Private mode: keep it for this visit.
    }
    return () => {
      document.documentElement.classList.remove('paper');
    };
  }, [light]);
  const Icon = light ? Moon : Sun;
  return (
    <button
      type="button"
      onClick={() => {
        setLight(!light);
      }}
      className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-line px-3.5 text-sm hover:border-accent"
    >
      <Icon className="h-4 w-4" aria-hidden /> {light ? 'Dark' : 'Light'}
    </button>
  );
}
