import { useEffect, useState, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function SwipeBackOverlay() {
  const [swipeProgress, setSwipeProgress] = useState(0); // 0 to 1
  const navigate = useNavigate();
  const stateRef = useRef({ accumulatedDeltaX: 0, isSwiping: false, progress: 0 });
  const timeoutRef = useRef<any>(null);
  const animRef = useRef<any>(null);

  useEffect(() => {
    const handleWheelEnd = () => {
      if (stateRef.current.isSwiping && stateRef.current.progress < 1) {
        // Snap back if threshold not reached
        const animateBack = () => {
          stateRef.current.progress -= 0.05;
          if (stateRef.current.progress > 0) {
            setSwipeProgress(stateRef.current.progress);
            animRef.current = requestAnimationFrame(animateBack);
          } else {
            stateRef.current.progress = 0;
            stateRef.current.accumulatedDeltaX = 0;
            stateRef.current.isSwiping = false;
            setSwipeProgress(0);
          }
        };
        cancelAnimationFrame(animRef.current);
        animRef.current = requestAnimationFrame(animateBack);
      }
    };

    const onWheel = (e: WheelEvent) => {
      // Only care about horizontal scrolling
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        if (e.deltaX < 0) {
          cancelAnimationFrame(animRef.current);
          stateRef.current.isSwiping = true;
          stateRef.current.accumulatedDeltaX -= e.deltaX;
          
          // Allow small positive deltaX to reduce it
        } else if (stateRef.current.isSwiping && e.deltaX > 0) {
          stateRef.current.accumulatedDeltaX -= e.deltaX;
          if (stateRef.current.accumulatedDeltaX < 0) stateRef.current.accumulatedDeltaX = 0;
        }

        if (stateRef.current.isSwiping) {
          const progress = Math.min(stateRef.current.accumulatedDeltaX / 400, 1);
          stateRef.current.progress = progress;
          setSwipeProgress(progress);

          if (progress >= 1) {
            stateRef.current.accumulatedDeltaX = 0;
            stateRef.current.progress = 0;
            stateRef.current.isSwiping = false;
            setSwipeProgress(0);
            navigate(-1);
          }
        }
      }
      
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(handleWheelEnd, 200);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => {
      window.removeEventListener('wheel', onWheel);
      clearTimeout(timeoutRef.current);
      cancelAnimationFrame(animRef.current);
    };
  }, [navigate]);

  if (swipeProgress === 0) return null;

  const size = 48 + (swipeProgress * 12); // Bubble grows slightly
  const xOffset = -50 + (swipeProgress * 70); // Slides in from left

  return (
    <div 
      style={{
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        width: '60px',
        zIndex: 9999,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center'
      }}
    >
      <div
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transform: `translateX(${xOffset}px)`,
          color: 'white',
          opacity: swipeProgress,
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          transition: 'none' // Controlled by state
        }}
      >
        <ArrowLeft size={24} style={{ opacity: swipeProgress * 2 }} />
      </div>
    </div>
  );
}
