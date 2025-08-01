interface SubHeaderBannerProps {
  title: string;
}

export default function SubHeaderBanner({ title }: SubHeaderBannerProps) {
  return (
    <div 
      className="w-full h-16 flex items-center justify-center relative my-4"
      style={{
        backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <h2 className="font-fell-sc text-xl text-parchment-dark font-bold tracking-wider">
        {title.toUpperCase()}
      </h2>
    </div>
  );
}