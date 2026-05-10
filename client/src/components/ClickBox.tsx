import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { click } from '../services/click';

interface Ripple {
    id: number;
    x: number;
    y: number;
}

export const ClickBox = () => {

    const boxRef = useRef<HTMLDivElement>(null);
    const [ripples, setRipples] = useState<Ripple[]>([]);

    const handleBoxClick = (event: React.MouseEvent<HTMLDivElement>) => {
        if (boxRef.current) {
            const rect = boxRef.current.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            click(x, y);
            console.log(`Clicked at: (${x}, ${y})`);
            
            const newRipple: Ripple = {
                id: Date.now(),
                x,
                y,
            };
            setRipples([...ripples, newRipple]);
        }
    };

    const removeRipple = (id: number) => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
    }

    return (
        <div
            className='relative w-[200px] h-[200px] cursor-crosshair overflow-hidden'
            ref={boxRef}
            onMouseDown={handleBoxClick}
        >
            <AnimatePresence>
                {ripples.map(ripple => (
                    <motion.span
                        key={ripple.id}
                        initial={{ scale: 0, opacity: 1 }}
                        animate={{ scale: 1, opacity: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        onAnimationComplete={() => removeRipple(ripple.id)}
                        className='absolute border-2 border-purple-800 bg-transparent rounded-full pointer-events-none'
                        style={{
                            width: 100,
                            height: 100,
                            left: ripple.x - 50,
                            top: ripple.y - 50,
                        }}
                />
            ))}

            </AnimatePresence>
        </div>
    );
}
