interface PirateCardProps {
  children: React.ReactNode;
  className?: string;
  useSubHeader?: boolean;
}

export default function PirateCard({ children, className = "", useSubHeader = false }: PirateCardProps) {
  const backgroundImage = useSubHeader 
    ? `url('/attached_assets/SubHeader_1754082223445.png')`
    : `url('/attached_assets/mapstain_1754082223444.png')`;

  return (
    <div 
      className={`relative p-6 shadow-lg ${className}`}
      style={{
        backgroundImage,
        backgroundSize: useSubHeader ? 'cover' : 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        minHeight: useSubHeader ? '120px' : '200px'
      }}
    >
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}