import { useEffect, useState } from 'react';
import { isInstalled } from '../install';

export default function InstallBanner() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => isInstalled());

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed || !prompt) return null;

  return (
    <button
      type="button"
      className="w-full bg-primary-500 px-4 py-3 text-left text-sm font-semibold text-white"
      onClick={() => prompt.prompt()}
    >
      Instalar o PDA
    </button>
  );
}
