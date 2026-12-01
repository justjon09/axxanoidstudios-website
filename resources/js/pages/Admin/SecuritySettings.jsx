import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { QRCodeSVG } from 'qrcode.react';
import { ShieldCheck, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';

export default function SecuritySettings() {
  const [enabled, setEnabled] = useState(false);
  const [setupData, setSetupData] = useState(null);
  const [confirmCode, setConfirmCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ga4Id, setGa4Id] = useState('');
  const [ga4Saved, setGa4Saved] = useState(false);

  useEffect(() => {
    axios.get('/api/admin/2fa/status').then((res) => {
      setEnabled(Boolean(res.data?.enabled));
    });
    // Inside existing useEffect:
    axios.get('/api/admin/options/ga4_measurement_id').then((res) => {
      setGa4Id(res.data?.option_value || '');
    });
  }, []);

  const handleStartSetup = async () => {
    setError('');
    setMessage('');
    const res = await axios.post('/api/admin/2fa/setup');
    setSetupData(res.data);
  };

  const handleConfirm = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('/api/admin/2fa/confirm', { code: confirmCode });
      setEnabled(true);
      setSetupData(null);
      setConfirmCode('');
      setMessage('Two-Factor Authentication is now active.');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid 6-digit code.');
    }
  };

  const handleDisable = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await axios.post('/api/admin/2fa/disable', { password: disablePassword });
      setEnabled(false);
      setDisablePassword('');
      setMessage('Two-Factor Authentication disabled.');
    } catch (err) {
      setError(err.response?.data?.message || 'Incorrect password.');
    }
  };

  const handleSaveGa4 = async (e) => {
    e.preventDefault();
    setError('');
    setGa4Saved(false);
    try {
      const res = await axios.put('/api/admin/options/ga4_measurement_id', {
        option_value: ga4Id.trim() || null,
      });
      setGa4Id(res.data?.option_value || '');
      setGa4Saved(true);
      setTimeout(() => setGa4Saved(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid GA4 Measurement ID.');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-white font-mono flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-sky-400" />
          <span>ADMIN_SECURITY // 2FA (TOTP)</span>
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Protect `/admin` with Google Authenticator, 1Password, or Authy.
        </p>
      </div>

      {message && (
        <div className="flex items-center gap-2 p-3 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
          <CheckCircle2 className="w-4 h-4" />
          <span>{message}</span>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {enabled ? (
        <form
          onSubmit={handleDisable}
          className="p-6 rounded border border-slate-800 bg-slate-900/50 space-y-4"
        >
          <div className="text-sm font-mono text-emerald-400">
            Status: 2FA Enabled & Enforced on Login
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-300 mb-1">
              Confirm Current Password to Disable
            </label>
            <input
              type="password"
              required
              value={disablePassword}
              onChange={(e) => setDisablePassword(e.target.value)}
              className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30 font-mono text-xs cursor-pointer"
          >
            Disable 2FA
          </button>
        </form>
      ) : !setupData ? (
        <div className="p-6 rounded border border-slate-800 bg-slate-900/50 space-y-4">
          <div className="text-sm font-mono text-amber-400">Status: 2FA Not Enabled</div>
          <button
            type="button"
            onClick={handleStartSetup}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>Generate 2FA Secret & QR Code</span>
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleConfirm}
          className="p-6 rounded border border-slate-800 bg-slate-900/50 space-y-5"
        >
          <div className="flex flex-col sm:flex-row gap-6 items-center">
            <div className="p-3 bg-white rounded">
              <QRCodeSVG value={setupData.otpauth_uri} size={160} />
            </div>
            <div className="space-y-2 text-xs font-mono">
              <p className="text-slate-300">
                1. Scan the QR code with your authenticator app, or enter this key manually:
              </p>
              <div className="p-2.5 rounded bg-slate-950 border border-slate-800 text-sky-400 select-all">
                {setupData.secret}
              </div>
              <p className="text-slate-400">2. Enter the 6-digit code below to activate.</p>
            </div>
          </div>

          <div className="flex gap-3">
            <input
              type="text"
              required
              maxLength={6}
              inputMode="numeric"
              placeholder="6-digit code"
              value={confirmCode}
              onChange={(e) => setConfirmCode(e.target.value.replace(/\D/g, ''))}
              className="flex-1 px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold cursor-pointer"
            >
              Verify & Enable
            </button>
          </div>
        </form>
      )}

      <form
        onSubmit={handleSaveGa4}
        className="p-6 rounded border border-slate-800 bg-slate-900/50 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-mono font-bold uppercase tracking-wider text-sky-400">
            Google Analytics 4 (GA4) Tracking
          </h2>
          {ga4Saved && <span className="text-xs font-mono text-emerald-400">Saved</span>}
        </div>
        <p className="text-xs text-slate-400 font-mono">
          Enter your GA4 Measurement ID (`G-XXXXXXXXXX`). Public views & clicks are tracked; `/admin/*` routes are excluded.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="G-XXXXXXXXXX"
            value={ga4Id}
            onChange={(e) => setGa4Id(e.target.value)}
            className="flex-1 px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm font-mono text-white"
          />
          <button
            type="submit"
            className="px-5 py-2 rounded bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold cursor-pointer"
          >
            Save GA4 ID
          </button>
        </div>
      </form>
    </div>
  );
}