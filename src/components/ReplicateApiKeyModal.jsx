import React, { useState, useEffect } from 'react';
import { X, Check, Clapperboard } from 'lucide-react';
import { apiUrl } from '../api';

export default function ReplicateApiKeyModal({ isOpen, onClose, onConfigSaved }) {
  const [provider, setProvider] = useState('wavespeed');
  const [apiKey, setApiKey] = useState('');
  const [providers, setProviders] = useState({});
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const loadStatus = () => {
    fetch(apiUrl('/api/v1/video-providers/status'))
      .then(res => res.json())
      .then(data => {
        if (data && data.providers) {
          setProviders(data.providers);
        }
      })
      .catch(err => console.error(err));
  };

  useEffect(() => {
    if (isOpen) {
      loadStatus();
      setStatusMsg(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch(apiUrl('/api/v1/video-providers/config'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, api_key: apiKey.trim() })
      });
      const data = await res.json();
      if (res.ok && data.configured) {
        setStatusMsg({ type: 'success', text: `${provider.toUpperCase()} API key connected!` });
        setApiKey('');
        loadStatus();
        if (onConfigSaved) onConfigSaved(true);
        setTimeout(() => onClose(), 1000);
      } else {
        setStatusMsg({ type: 'error', text: data.detail || 'Could not save API key.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const providerList = [
    { id: 'wavespeed', label: '1. WaveSpeed AI (Wan 2.1 / LTX)', placeholder: 'wsk_live_...' },
    { id: 'kie', label: '2. Kie.ai (Kling 2.6 / Wan 2.2)', placeholder: 'Paste Kie.ai API key...' },
    { id: 'siliconflow', label: '3. SiliconFlow (Wan 2.2 / Wan 2.1)', placeholder: 'sk-...' },
    { id: 'deapi', label: '4. deAPI (LTX-2.5 / MiniMax H3)', placeholder: 'sk-dp-...' },
    { id: 'ltx', label: '5. LTX API (Lightricks)', placeholder: 'ltxv_...' },
    { id: 'replicate', label: '6. Replicate (LTX-Video)', placeholder: 'r8_...' },
    { id: 'fal', label: '7. Fal AI (MiniMax Image-to-Video)', placeholder: 'Paste Fal API key...' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-300 rounded-xl max-w-md w-full p-6 relative space-y-4 text-slate-900 shadow-xl">
        <button
          type="button"
          onClick={onClose}
          className="group absolute top-4 right-4 text-black p-1.5 rounded-lg hover:bg-slate-200/80 transition"
          title="Close"
        >
          <X className="w-4 h-4 transition-transform duration-300 ease-in-out group-hover:rotate-180" strokeWidth={3} />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center border border-indigo-700 shrink-0">
            <Clapperboard className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">Video Agent (Multi-Provider Fallback)</h3>
            <p className="text-xs text-slate-600">Failover: WaveSpeed → Kie.ai → SiliconFlow → deAPI → LTX → Magic Hour → Fal AI → Replicate</p>
          </div>
        </div>

        {/* Interconnected Provider Status List */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5 text-xs">
          {providerList.map((item) => {
            const st = providers[item.id] || {};
            return (
              <div key={item.id} className="flex items-center justify-between bg-white px-2.5 py-1.5 rounded border border-slate-200">
                <span className="font-semibold text-slate-800">{item.label}</span>
                {st.configured ? (
                  <span className="flex items-center gap-1 text-[10px] font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-bold border border-emerald-300">
                    <Check className="w-3 h-3" /> {st.preview}
                  </span>
                ) : (
                  <span className="text-[10px] font-mono text-slate-400">Not set</span>
                )}
              </div>
            );
          })}
        </div>

        <form onSubmit={handleSave} className="space-y-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 block">
              Select Provider to Add / Replace Key:
            </label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-indigo-600"
            >
              {providerList.map((p) => (
                <option key={p.id} value={p.id}>{p.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 block">
              Enter API Key:
            </label>
            <input
              type="password"
              required
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={providerList.find(p => p.id === provider)?.placeholder || 'Paste API key...'}
              className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 font-mono transition"
            />
          </div>

          {statusMsg && (
            <div
              className={`p-2.5 rounded-lg text-xs font-semibold ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-300'
                  : 'bg-red-50 text-red-800 border border-red-300'
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white border border-indigo-700 transition disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Key'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
