import { useState, useEffect } from 'react';
import { getUser, register, login, logout } from './services/auth';
import { getUserClicks } from './services/click';
import { HeatMap } from './components/HeatMap';
import type { Click } from './components/HeatMap';
import { ClickBox } from './components/ClickBox';
import { AuthBox } from './components/AuthBox';
import { Toggle } from './components/Toggle';
import { Notification } from './components/Notification'
import { motion, AnimatePresence } from 'motion/react';

function App() {

  const [notify, setNotify] = useState<string>('');

  const triggerNotification = (message: string) => {
    setNotify(message);
    setTimeout(() => setNotify(''), 3000)
  }

  const [user, setUser] = useState<string | null>(null);
  const [view, setView] = useState<'login' | 'register' | 'click' | 'heat'>('login');

  // Determine if user is logged in on initial load
  useEffect(() => {
    const fetchUser = async () => {
      const data = await getUser();
      if (data.username) {
        setUser(data.username);
        setView('click');
      } else {
        setUser(null);
        setView('login');
      }
    }
    fetchUser()
  }, []);

  const handleRegister = async (username: string, password: string) => {
    const data = await register(username, password);
    if (data.username) {
      setUser(data.username);
      setView('click');
      return true;
    } else {
      setUser(null);
      setView('register');
      return false;
    }
  }

  const handleLogin = async (username: string, password: string) => {
    const data = await login(username, password);
    if (data.username) {
      setUser(data.username);
      setView('click');
      return true;
    } else {
      setUser(null);
      setView('login');
      return false;
    }
  }

  const handleLogOut = async () => {
    await logout();
    setUser(null);
    setClicks([]);
    setView('login');
  }

  const [clicks, setClicks] = useState<Click[]>([]);
  useEffect(() => {
    if (!user || view === 'login' || view === 'register') return;
    const fetchClicks = async () => {
      const data = await getUserClicks();
      setClicks(data);
    }
    fetchClicks();
  }, [user, view]);


return (
  <div className='flex flex-col items-center justify-center w-screen h-screen bg-slate-900 text-slate-200'>
    <nav className='fixed inset-x-4 top-4 p-4 rounded-full bg-slate-800 grid grid-cols-3 items-center z-50'>
      <span className='justify-self-start'>
        {view !== 'login' && view !== 'register' ? user : ''}
      </span>
      
      {view === 'login' || view === 'register' ? (
        <span className='justify-self-center py-1'>Heat Map App</span>
      ) : (
        <Toggle 
          leftText='Click' 
          rightText='Heat' 
          onToggle={() => setView(view === 'click' ? 'heat' : 'click')} 
        />
      )}
      
      <span className='justify-self-end'>
        {view !== 'login' && view !== 'register' ? (
          <button onClick={handleLogOut} className='bg-slate-900 p-2 px-6 rounded-full cursor-pointer overflow-hidden hover:bg-purple-800 duration-300'>
            Logout
          </button>
        ) : (
          ''
        )}
      </span>
    </nav>

    {/* Outer AnimatePresence for Login vs. Feature */}
    <AnimatePresence mode='wait'>
      {view === 'click' || view === 'heat' ? (
        <motion.div
          key='main-feature'
          initial={{ opacity: 0 , y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
          className='border-4 border-slate-800 bg-slate-900 overflow-hidden'
        >
          {/* Nested AnimatePresence for swapping internal content while border stays */}
          <AnimatePresence mode='wait'>
            {view === 'heat' ? (
              <motion.div
                key='heat-view'
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
              >
                <HeatMap points={clicks} />
              </motion.div>
            ) : (
              <ClickBox />
            )}
          </AnimatePresence>
        </motion.div>
      ) : (
        <motion.div
          key='auth-feature'
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.2 }}
        >
          <AuthBox
            type={view}
            onToggle={() => setView(view === 'login' ? 'register' : 'login')}
            onRegister={handleRegister}
            onLogin={handleLogin}
          />
        </motion.div>
      )}
    </AnimatePresence>

    <AnimatePresence>
      {notify && (
        <Notification message={notify} />
      )}
    </AnimatePresence>

  </div>
);
}

export default App;