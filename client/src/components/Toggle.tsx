import { motion } from 'motion/react';
import { useState } from 'react';

interface ToggleProps {
    leftText: string;
    rightText: string;
    onToggle: () => void;
}

export const Toggle = ({ leftText, rightText, onToggle }: ToggleProps) => {

    const [toggled, setToggled] = useState(false);

    function toggle() {
        setToggled(!toggled);
        onToggle();
    }

    return (
        <div className='
            relative
            flex flex-row
            items-center
            justify-self-center
            justify-between
            px-2
            py-1
            gap-4
            rounded-full
            bg-slate-900
            text-slate-200
            cursor-pointer
            '
            onClick={() => toggle()}
        >
            <motion.div
                layout
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className='absolute top-1 bottom-1 w-[calc(50%-8px)] bg-purple-800 rounded-full z-0'
                style={{ left: toggled ? 'calc(50% + 4px)' : '4px' }}
            />
            <span className='z-10'>{leftText}</span>
            <span className='z-10'>{rightText}</span>
        </div>
    )
}