interface SubHeaderBannerProps {
  title: string;
  className?: string;
}

export default function SubHeaderBanner({ title, className }: SubHeaderBannerProps) {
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
          data-text={title.toUpperCase()}>
        {title.toUpperCase()}
      </h2>
    </div>
  );
}