interface SubHeaderBannerProps {
  title: string;
  className?: string;
}

export default function SubHeaderBanner({ title, className }: SubHeaderBannerProps) {
  let displayText = title.toUpperCase() === 'NEW' ? 'GAME STATS' : title.toUpperCase();
  
  // Handle the specific case for puzzle schedule
  if (displayText === '⚓ DAILY PUZZLE SCHEDULE ⚓') {
    displayText = 'PUZZLE SCHEDULE';
  }

  // Handle the specific case for sink calc
  if (displayText === 'SINK CALC') {
    displayText = 'EXCEPTIONS';
  }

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
      <h2 className="subheader-banner-text"
          data-text={displayText}
          style={{ transform: 'translateY(4px)' }}>
        {displayText}
      </h2>
    </div>
  );
}