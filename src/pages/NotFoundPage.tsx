import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Home, ArrowLeft, Settings, Wrench } from 'lucide-react';
import { motion } from 'framer-motion';

const NotFoundPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    console.error('404 Error: User attempted to access non-existent route:', location.pathname);
  }, [location.pathname]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100 } as const,
    }
  };

  return (
    <div className='relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background text-foreground selection:bg-primary/20'>
      <div className='absolute inset-0 -z-10 opacity-5'>
        <div className='absolute top-10 left-10 h-64 w-64 rounded-full border-4 border-dashed border-primary animate-spin-slow' style={{ animationDuration: '30s' }} />
        <div className='absolute bottom-10 right-10 h-96 w-96 rounded-full border-2 border-primary' />
      </div>

      <motion.div
        className='container max-w-lg px-4 text-center'
        variants={containerVariants}
        initial='hidden'
        animate='visible'
      >
        <div className='relative mx-auto mb-8 h-40 w-40'>
          <motion.div
            className='absolute inset-0 text-primary/20'
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 10, ease: 'linear' }}
          >
            <Settings className='h-full w-full' />
          </motion.div>
          <motion.div
            className='absolute -right-6 -top-6 h-20 w-20 text-muted-foreground/30'
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 7, ease: 'linear' }}
          >
            <Settings className='h-full w-full' />
          </motion.div>

          <motion.div
            className='absolute inset-0 flex items-center justify-center text-primary'
            initial={{ rotate: -45, scale: 0.8 }}
            animate={{
              rotate: [-45, -30, -45],
              scale: [1, 1.1, 1]
            }}
            transition={{
              repeat: Infinity,
              duration: 3,
              ease: 'easeInOut'
            }}
          >
            <Wrench className='h-20 w-20 drop-shadow-lg' strokeWidth={1.5} />
          </motion.div>
        </div>

        <motion.div variants={itemVariants} className='space-y-4'>
          <h1 className="text-6xl font-bold text-primary">404</h1>

          <h1 className='text-4xl font-bold tracking-tight'>
            Page Not Found
          </h1>
          <p className='text-muted-foreground text-lg'>
            Sorry, the page you are looking for does not exist.
          </p>
        </motion.div>

        {/* Button Section */}
        <motion.div
          variants={itemVariants}
          className='mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center'
        >
          <Button
            onClick={() => navigate(-1)}
            variant='outline'
            size='lg'
            className='group border-primary/20 hover:border-primary hover:bg-primary/5 transition-all'
          >
            <ArrowLeft className='mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1' />
            Back
          </Button>

          <Button
            onClick={() => navigate('/dashboard')}
            size='lg'
            className='group bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20'
          >
            <Home className='mr-2 h-4 w-4' />
            Dashboard
          </Button>
        </motion.div>

      </motion.div>
    </div>
  );
};

export default NotFoundPage;