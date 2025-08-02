interface SubHeaderBannerProps {
  title: string;
}

export default function SubHeaderBanner({ title }: SubHeaderBannerProps) {
  return (
    <div 
      className="w-full h-16 flex items-center justify-center relative -mb-4 z-10"
      style={{
        backgroundImage: `url('/attached_assets/SubHeader_1754082223445.png')`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <h2 className="font-fell-sc text-xl font-bold tracking-wider absolute inset-0 flex items-center justify-center doodle-text doodle-underline" 
          style={{ color: '#76360C', transform: 'translateY(7px)' }}
          data-text={title.toUpperCase()}>
        {title.toUpperCase()}
      </h2>
    </div>
  );
}