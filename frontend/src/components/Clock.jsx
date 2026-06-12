import React, { useState, useEffect } from 'react';
import { Clock as ClockIcon } from 'lucide-react';

export default function Clock() {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    // Update the time every second
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);

    // Cleanup the interval on component unmount
    return () => clearInterval(timerId);
  }, []);

  // Format date and time
  const dateStr = time.toLocaleDateString(undefined, { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });
  
  const timeStr = time.toLocaleTimeString(undefined, { 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  });

  return (
    <div className="flex items-center gap-2 bg-white/60 px-3 py-1.5 rounded-xl border border-slate-200/60 shadow-sm backdrop-blur-md">
      <ClockIcon className="w-4 h-4 text-sky-500" />
      <div className="flex flex-col">
        <span className="text-[10px] text-slate-500 font-medium leading-none mb-0.5">{dateStr}</span>
        <span className="text-xs text-slate-800 font-bold leading-none tracking-wider">{timeStr}</span>
      </div>
    </div>
  );
}
