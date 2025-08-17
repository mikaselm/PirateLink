interface FullWidthHeaderProps {
  title: string;
  className?: string;
}

export default function FullWidthHeader({ title, className }: FullWidthHeaderProps) {
  return (
    <div
      className="w-full h-20 flex items-center justify-center relative mb-4 z-10"
      style={{
        backgroundImage: `url('/attached_assets/Full Width Header_1754082223445.png')`,
        backgroundSize: 'contain',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <h2 className={`full-width-header-text ${className || ''}`}
          data-text={title.toUpperCase()}>
        {title.toUpperCase()}
      </h2>
    </div>
  );
}