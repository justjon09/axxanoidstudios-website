import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

axios.defaults.withCredentials = true;
axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const response = await axios.get('/api/admin/auth/me');
                setUser(response.data);
            } catch (error) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    // const login = async (credentials) => {
    //     try {
    //         const response = await axios.post('/api/auth/login', credentials, {
    //             headers: { 'Content-Type': 'application/json' }
    //         });
    //         setUser(response.data.user);
    //     } catch (error) {
    //         console.error('Login failed:', error);
    //     }
    // };

    const login = async (credentials) => {
        const response = await axios.post('/api/auth/login', credentials, {
        headers: { 'Content-Type': 'application/json' },
        });
        if (response.data?.user) {
            setUser(response.data.user);
        }
        return response.data;
    };

    const logout = async () => {
        try {
            await axios.post('/api/admin/auth/logout');
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;