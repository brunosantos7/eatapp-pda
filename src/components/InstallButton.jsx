import { useEffect, useState } from 'react';
import { isInstalled, isIos } from '../install';

export default function InstallButton() {
  const [prompt, setPrompt] = useState(null);
  const [help, setHelp] = useState(false);
  const [installed, setInstalled] = useState(() => isInstalled());

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setPrompt(event);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (installed) return null;

  const install = async () => {
    if (prompt) {
      await prompt.prompt();
      setPrompt(null);
      return;
    }
    setHelp(true);
  };

  return (
    <>
      <button type="button" className="min-h-11 rounded-full px-2 text-sm font-semibold text-primary-600" onClick={install}>
        Instalar
      </button>
      {help && (
        <div className="absolute inset-x-4 top-16 z-30 rounded-2xl bg-white p-4 text-sm shadow-lg">
          <p className="font-medium">Instalar o PDA</p>
          <p className="mt-2 text-gray-600">
            {isIos()
              ? 'No Safari, toca em Partilhar e depois em Adicionar ao ecrã inicial. O aviso de pedidos prontos no iOS só funciona depois disso.'
              : 'No menu do browser, escolhe Instalar aplicação.'}
          </p>
          <button type="button" className="mt-3 min-h-11 text-sm font-semibold text-primary-600" onClick={() => setHelp(false)}>
            Fechar
          </button>
        </div>
      )}
    </>
  );
}
