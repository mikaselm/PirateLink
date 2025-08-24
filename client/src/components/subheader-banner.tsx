import { useState, useEffect } from 'react';

interface SubHeaderBannerProps {
  title: string;
  className?: string;
}

export default function SubHeaderBanner({ title, className }: SubHeaderBannerProps) {
  const [pirateTime, setPirateTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const pacificTime = now.toLocaleString('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: 'numeric',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
      setPirateTime(`PIRATE TIME: ${pacificTime}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const displayText = title.toUpperCase() === 'NEW' ? pirateTime : title.toUpperCase();

  return (
    <div
      className="w-full h-16 flex items-center justify-center relative mb-2 z-10"
      style={{
        backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <h2 className={`subheader-banner-text ${className || ''}`}
          data-text={displayText}>
        {displayText}
      </h2>
    </div>
  );
}