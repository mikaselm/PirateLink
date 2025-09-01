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

  // Handle the specific case for doubloon exchange rate
  if (displayText === 'DOUBLOON EXCHANGE RATE') {
    displayText = 'EXCHANGE RATE';
  }

  // Handle the specific case for dub prices
  if (displayText === 'DUB PRICES') {
    displayText = 'COSTS';
  }

  return (
    <div
      className="w-full h-16 flex items-center justify-center relative mb-2 z-20"
      style={{
        backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <h2 className="subheader-banner-text"
          data-text={displayText}
          style={{ transform: 'translateY(7px)' }}>
        {displayText}
      </h2>
    </div>
  );
}