import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import AuthContext from '../../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [requires2fa, setRequires2fa] = useState(false);
    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login, verifyTwoFactor } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        try {
        if (requires2fa) {
            await verifyTwoFactor(code);
            navigate('/admin');
            return;
        }

        const result = await login({ email, password, remember });
        if (result?.requires_2fa) {
            setRequires2fa(true);
        } else {
            navigate('/admin');
        }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid credentials');
        }
    };

    return (
        <div className="bg-slate-950 text-white min-h-screen flex items-center justify-center p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md p-8 bg-slate-900 border border-slate-800 rounded-lg space-y-5"
            >
                <div className="flex items-center gap-2 font-mono text-lg font-bold text-white">
                    <ShieldCheck className="w-5 h-5 text-sky-400" />
                    <span>{requires2fa ? '2FA_CHALLENGE // TOTP' : 'AXXANOID // ADMIN LOGIN'}</span>
                </div>

                {error && (
                    <div className="p-3 rounded bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-mono">
                        {error}
                    </div>
                )}

                {!requires2fa ? (
                    <>
                        <div>
                            <label htmlFor="email" className="block text-xs font-mono text-slate-300 mb-1">
                                Email
                            </label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:border-sky-500 focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-xs font-mono text-slate-300 mb-1">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-3 py-2 rounded bg-slate-950 border border-slate-800 text-sm text-white focus:border-sky-500 focus:outline-none"
                                required
                            />
                        </div>
                        <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={remember}
                                onChange={(e) => setRemember(e.target.checked)}
                                className="rounded border-slate-700 bg-slate-950 text-sky-500"
                            />
                            <span>Remember session</span>
                        </label>
                    </>
                ) : (
                    <div>
                        <label htmlFor="code" className="block text-xs font-mono text-slate-300 mb-1">
                            6-Digit Authenticator Code
                        </label>
                        <input
                            type="text"
                            id="code"
                            inputMode="numeric"
                            maxLength={6}
                            autoFocus
                            placeholder="000000"
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                            className="w-full px-3 py-2.5 rounded bg-slate-950 border border-slate-800 text-lg tracking-widest font-mono text-center text-sky-400 focus:border-sky-500 focus:outline-none"
                            required
                        />
                    </div>
                )}

                <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-mono text-xs font-bold px-4 py-2.5 rounded transition cursor-pointer"
                >
                    <span>{requires2fa ? 'Verify Code' : 'Authenticate'}</span>
                    <ArrowRight className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
};

export default Login;