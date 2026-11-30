import { useRegisterSW } from 'virtual:pwa-register/react';

export default function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div className="fixed inset-x-4 bottom-24 z-30 rounded-2xl bg-white p-4 shadow-lg">
      <p className="text-sm font-medium">Há uma versão nova do PDA.</p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="min-h-11 flex-1 rounded-xl bg-primary-500 text-sm font-semibold text-white"
          onClick={() => updateServiceWorker(true)}
        >
          Atualizar
        </button>
        <button
          type="button"
          className="min-h-11 rounded-xl px-4 text-sm font-semibold text-gray-600"
          onClick={() => setNeedRefresh(false)}
        >
          Depois
        </button>
      </div>
    </div>
  );
}
