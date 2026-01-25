'use client'

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function VerifyAccount() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [resendTimer, setResendTimer] = useState(0);
    const [resending, setResending] = useState(false);

    useEffect(() => {
        if (resendTimer <= 0) return;

        const interval = setInterval(() => {
            setResendTimer(prev => prev - 1);
        }, 1000);

        return () => clearInterval(interval);
    }, [resendTimer]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const res = await fetch('/api/auth-intakes/verify', {
                method: 'POST',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code })
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || "Verification failed");
                return;
            }

            setSuccess(true);
        } catch (err) {
            setError('Server error. Try again');
        } finally {
            setLoading(false);
        }
    }

    async function handleResend() {
        if (!email) {
            setError('Please enter your email first');
            return;
        }

        setError('');
        setResending(true);

        try {
            const res = await fetch('/api/auth-intakes/resendcode', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            const data = await res.json();

            if (!res.ok) {
                setError(data.error || 'Failed to resend code');
                return;
            }

            setResendTimer(120);
        } catch {
            setError('Server error while resending');
        } finally {
            setResending(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <div className="w-full max-w-md bg-white p-6 rounded-xl shadow-md">
                {!success ? (
                    <div className="space-y-4">
                        <h2 className="text-2xl font-bold text-gray-800 text-center">Verify Your Account</h2>
                        <p className="text-gray-600 text-center">Enter the verification code sent to your email</p>

                        {error && <p className="text-red-500 text-center">{error}</p>}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <input
                                type="email"
                                placeholder="Email used during Signup"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <input
                                type="text"
                                placeholder="Verification Code"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                required
                                className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700 disabled:bg-gray-300"
                            >
                                {loading ? 'Verifying...' : 'Verify Account'}
                            </button>
                        </form>

                        <button
                            onClick={handleResend}
                            disabled={resendTimer > 0 || resending}
                            className={`w-full p-3 rounded-md ${
                                resendTimer > 0
                                    ? 'bg-gray-300 cursor-not-allowed'
                                    : 'bg-green-600 text-white hover:bg-green-700'
                            }`}
                        >
                            {resendTimer > 0
                                ? `Resend code in ${resendTimer}s`
                                : resending
                                ? 'Resending...'
                                : 'Did not receive code? Resend'}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4 text-center">
                        <h2 className="text-2xl font-bold text-green-600">Account Verified</h2>
                        <p className="text-gray-700">Your account has been verified. You can login now.</p>
                        <button
                            onClick={() => router.push('/auth/login')}
                            className="bg-blue-600 text-white p-3 rounded-md hover:bg-blue-700"
                        >
                            Go to Login
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
