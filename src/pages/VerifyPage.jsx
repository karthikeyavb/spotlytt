import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Loader2 } from 'lucide-react';

const VerifyPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { login, register } = useAuth(); // Destructure register as well
    const [status, setStatus] = useState('verifying'); // verifying, success, error

    useEffect(() => {
        const verifyToken = async () => {
            const token = searchParams.get('token');

            if (!token) {
                setStatus('error');
                return;
            }

            try {
                // Call Server API to verify token
                const result = await api.auth.verify(token);

                if (result.user) {
                    // Verification Successful
                    // If we want to auto-login, we could, but we might not have the password here (magic link flow).
                    // However, register stored the password hash.
                    // Login might require password re-entry OR we issue a JWT from verify endpoint.
                    // The current login flow requires password.
                    // Implementation Plan said "redirect to login or auto-login".
                    // Since we don't have the password here (unless we stored in localStorage, but we want to avoid relying on it),
                    // let's redirect to AuthPage with a success message? 
                    // OR, if we assume the user clicked the link in the same browser, we MIGHT have `pending_auth` still.

                    // Helper: Check local storage just for auto-login convenience, but don't fail if missing.
                    const pendingAuth = JSON.parse(localStorage.getItem('pending_auth'));
                    if (pendingAuth && pendingAuth.email && pendingAuth.formData.password) {
                        const loginRes = await login({ email: pendingAuth.email, password: pendingAuth.formData.password });
                        if (loginRes.success) {
                            localStorage.removeItem('pending_auth'); // Clear pending auth after successful login
                            navigate('/');
                            return;
                        }
                    }

                    // Fallback: Redirect to Login
                    setStatus('success');
                    localStorage.removeItem('pending_auth'); // Clear pending auth even if auto-login failed or wasn't attempted
                    setTimeout(() => navigate('/auth'), 2000);
                } else {
                    throw new Error(result.message || "Verification failed");
                }
            } catch (error) {
                console.error("Verification callback failed", error);
                setStatus('error');
            }
        };

        verifyToken();
    }, [searchParams, login, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-gray)]">
            <div className="bg-white p-8 rounded-2xl shadow-lg max-w-md w-full text-center">
                {status === 'verifying' && (
                    <div className="flex flex-col items-center">
                        <Loader2 className="w-12 h-12 text-[var(--primary)] animate-spin mb-4" />
                        <h2 className="text-xl font-bold">Verifying your link...</h2>
                    </div>
                )}
                {status === 'success' && (
                    <div className="text-green-500">
                        <h2 className="text-2xl font-bold mb-2">Successfully Verified!</h2>
                        <p className="text-gray-500">Redirecting you to the app...</p>
                    </div>
                )}
                {status === 'error' && (
                    <div className="text-red-500">
                        <h2 className="text-2xl font-bold mb-2">Verification Failed</h2>
                        <p className="text-gray-500 mb-6">Invalid or missing token.</p>
                        <button
                            onClick={() => navigate('/auth')}
                            className="text-[var(--primary)] underline font-medium"
                        >
                            Back to Login
                        </button>
                    </div>
                )}
                {status === 'expired' && (
                    <div className="text-orange-500">
                        <h2 className="text-2xl font-bold mb-2">Link Expired</h2>
                        <p className="text-gray-500 mb-6">This login link has expired.</p>
                        <button
                            onClick={() => navigate('/auth')}
                            className="text-[var(--primary)] underline font-medium"
                        >
                            Request a new link
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VerifyPage;
