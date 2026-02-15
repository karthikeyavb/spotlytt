import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2 } from 'lucide-react';

const VerifyPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { login } = useAuth();
    const [status, setStatus] = useState('verifying'); // verifying, success, error

    useEffect(() => {
        const verifyToken = () => {
            const token = searchParams.get('token');
            const pendingAuth = JSON.parse(localStorage.getItem('pending_auth'));

            if (!token || !pendingAuth || pendingAuth.token !== token) {
                setStatus('error');
                return;
            }

            // Verify expiration (e.g., 10 minutes)
            const now = new Date().getTime();
            if (now - pendingAuth.timestamp > 10 * 60 * 1000) {
                setStatus('expired');
                return;
            }

            // Success
            login({ email: pendingAuth.email });
            localStorage.removeItem('pending_auth');
            setStatus('success');
            setTimeout(() => navigate('/feed'), 1500);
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
