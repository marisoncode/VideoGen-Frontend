import React, { useState, useEffect } from 'react';
import { X, Check, ExternalLink, Cloud, ShieldCheck } from 'lucide-react';
import { apiUrl } from '../api';

export default function CloudflareApiKeyModal({ isOpen, onClose, onConfigSaved }) {
  const [accountId, setAccountId] = useState('');
  const [apiToken, setApiToken] = useState('');
  const [slot, setSlot] = useState('user');
  const [accounts, setAccounts] = useState([]);
  const [freeAllowance, setFreeAllowance] = useState('10,000 Neurons/day per account');
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null);

  const loadStatus = () => {
    fetch(apiUrl('/api/v1/cloudflare/status'))
      .then(res => res.json())
      .then(data => {
        if (data) {
          setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
          if (data.free_allowance) setFreeAllowance(data.free_allowance);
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
    if (!accountId.trim() || !apiToken.trim()) {
      setStatusMsg({ type: 'error', text: 'Please enter both your Cloudflare Account ID and API Token.' });
      return;
    }

    setLoading(true);
    setStatusMsg(null);

    try {
      const res = await fetch(apiUrl('/api/v1/cloudflare/config'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_id: accountId.trim(),
          api_token: apiToken.trim(),
          slot
        })
      });
      const data = await res.json();
      if (data.configured) {
        setStatusMsg({ type: 'success', text: data.message || 'Cloudflare credentials saved!' });
        setAccountId('');
        setApiToken('');
        loadStatus();
        if (onConfigSaved) onConfigSaved(true);
        setTimeout(() => onClose(), 1200);
      } else {
        setStatusMsg({ type: 'error', text: 'Failed to configure Cloudflare credentials.' });
      }
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
      <div className="bg-white border border-slate-300 rounded-xl max-w-lg w-full p-6 relative space-y-4 text-slate-900 shadow-xl max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="group absolute top-4 right-4 text-black p-1.5 rounded-lg hover:bg-slate-200/80 transition"
          title="Close"
        >
          <X className="w-4 h-4 transition-transform duration-300 ease-in-out group-hover:rotate-180" strokeWidth={3} />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-orange-500 text-white flex items-center justify-center border border-orange-600 shrink-0">
            <Cloud className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900">Image Agent (Multi-Account FLUX)</h3>
              <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.5 rounded font-bold">
                {freeAllowance}
              </span>
            </div>
            <p className="text-xs text-slate-600">Auto-rotates across up to 3 Cloudflare accounts + your manual key + deAPI/Replicate</p>
          </div>
        </div>

        {accounts.length > 0 ? (
          <div className="bg-emerald-50 border border-emerald-300 rounded-lg p-3 space-y-2 text-xs text-emerald-950">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>{accounts.length} Active Failover Account(s)</span>
              </div>
              <span className="text-[10px] font-mono bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded font-bold">
                Auto-Rotation On
              </span>
            </div>
            <div className="space-y-1">
              {accounts.map((acc, i) => (
                <div key={i} className="flex items-center justify-between text-[11px] font-mono bg-white/80 px-2 py-1 rounded border border-emerald-200">
                  <span className="font-bold text-emerald-900">{acc.label}</span>
                  <span className="text-emerald-700">{acc.account_id_preview} • {acc.token_preview}</span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-300 space-y-1.5 leading-relaxed">
            <div className="font-semibold text-slate-900 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>How to get your free Cloudflare credentials:</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-slate-600 text-[11px]">
              <li>Create a free account at <a href="https://dash.cloudflare.com" target="_blank" rel="noreferrer" className="text-blue-600 underline font-semibold inline-flex items-center gap-0.5">dash.cloudflare.com <ExternalLink className="w-2.5 h-2.5" /></a> (no credit card required).</li>
              <li>Copy your <strong>Account ID</strong> from the dashboard sidebar.</li>
              <li>Go to <strong>My Profile → API Tokens → Create Token</strong>, choose the <strong>Workers AI</strong> template, and create a token.</li>
            </ol>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3 pt-1">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 block">
              Add / Update Failover Slot:
            </label>
            <select
              value={slot}
              onChange={(e) => setSlot(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-600"
            >
              <option value="user">Personal / Manual User Key (Used when built-in quotas finish)</option>
              <option value="1">Built-in Account 1 (Primary)</option>
              <option value="2">Built-in Account 2 (Failover 1)</option>
              <option value="3">Built-in Account 3 (Failover 2)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 block">
              Cloudflare Account ID:
            </label>
            <input
              type="text"
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
              placeholder="e.g. 7f8a9b2c3d4e5f6a..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-800 block">
              Cloudflare API Token:
            </label>
            <input
              type="password"
              value={apiToken}
              onChange={(e) => setApiToken(e.target.value)}
              placeholder="e.g. cfat_..."
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs font-mono text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition"
            />
          </div>

          {statusMsg && (
            <div className={`p-2.5 rounded-lg text-xs font-medium border ${statusMsg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' : 'bg-red-50 text-red-800 border-red-300'}`}>
              {statusMsg.text}
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-1.5 rounded-lg text-xs font-bold bg-orange-600 hover:bg-orange-700 text-white border border-orange-700 transition flex items-center gap-1.5"
            >
              {loading ? 'Saving...' : 'Save Credentials'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
