import { useState } from 'react';
import { Toggle } from './Toggle';
import { motion, AnimatePresence } from 'motion/react';

interface AuthBoxProps {
    type: 'login' | 'register';
    onToggle: () => void;
    onRegister: (username: string, password: string) => Promise<boolean>;
    onLogin: (username: string, password: string) => Promise<boolean>;
}

export const AuthBox = ({ type, onRegister, onLogin, onToggle }: AuthBoxProps) => {
    const [username, setUsername] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const handleRegister = async () => {
        const success = await onRegister(username, password);
        if (success) {
            setTimeout(() => {
                setUsername('');
                setPassword('');
            }, 250);
        }
    };

    const handleLogin = async () => {
        const success = await onLogin(username, password);
        if (success) {
            setTimeout(() => {
                setUsername('');
                setPassword('');
            }, 250);
        }
    };

    return (
        <div className='flex flex-col items-center gap-4 bg-slate-800 p-4 rounded-lg'>
            <Toggle leftText='Log' rightText='Reg' onToggle={onToggle} />
            <input className='bg-slate-900 hover:bg-purple-800 duration-300 p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-800' placeholder='Username' value={username} onChange={(e) => setUsername(e.target.value)} />
            <input className='bg-slate-900 hover:bg-purple-800 duration-300 p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-purple-800' placeholder='Password' type='password' value={password} onChange={(e) => setPassword(e.target.value)} />
            
            <motion.button // Actual Button
                layout
                transition={{ duration: 0.2, ease: 'easeInOut' }}
                className='bg-slate-900 p-2 px-6 rounded-full cursor-pointer overflow-hidden hover:bg-purple-800 duration-300'
                onClick={type === 'login' ? handleLogin : handleRegister}
            >
                <AnimatePresence mode='popLayout' initial={false}>
                    <motion.span // Text inside the button
                        key={type}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                    >
                        {type === 'login' ? 'Login' : 'Register'}
                    </motion.span>
                </AnimatePresence>
            </motion.button>
        </div>
    );
};