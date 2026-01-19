import { useEffect, useState } from 'react';
import Dashboard from './components/Dashboard';
import LoginButton from './components/LoginButton';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check for auth token in URL (from OAuth callback)
        const params = new URLSearchParams(window.location.search);
        const token = params.get('token');

        if (token) {
            localStorage.setItem('authToken', token);
            setIsAuthenticated(true);
            // Clean up URL
            window.history.replaceState({}, document.title, '/');
        } else {
            // Check if token exists in localStorage
            const storedToken = localStorage.getItem('authToken');
            setIsAuthenticated(!!storedToken);
        }

        setIsLoading(false);
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin"></div>
                <p className="text-slate-500 font-bold animate-pulse text-sm">Authenticating...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50">
            {isAuthenticated ? <Dashboard /> : <LoginButton />}
        </div>
    );
}

export default App;
