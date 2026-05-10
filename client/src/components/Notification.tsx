import { motion } from 'motion/react'

export const Notification = ({ message }: { message: string }) => {

    return (
        <motion.div className='fixed top-50 right-10 p-4 rounded-full bg-purple-800'
        initial= {{ x: 200}}
        animate= {{ x: 0 }}
        exit= {{ x: 200 }}
        transition={{ duration: 0.4 }}
        >
            {message}
        </motion.div>
    );
}