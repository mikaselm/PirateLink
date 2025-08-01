import { ReactNode } from "react";

interface MapStainCardProps {
  children: ReactNode;
  className?: string;
}

export default function MapStainCard({ children, className = "" }: MapStainCardProps) {
  return (
    <div 
      className={`relative p-6 mb-4 ${className}`}
      style={{
        backgroundImage: `url('/attached_assets/mapstain_1754082223444.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        minHeight: '120px'
      }}
    >
      <div className="relative z-10 text-parchment-dark">
        {children}
      </div>
    </div>
  );
}