interface HeroBannerProps {
  className?: string;
}

export default function HeroBanner({ className = "" }: HeroBannerProps) {
  return (
    <div
      className={`athlex-page-hero ${className}`.trim()}
      role="img"
      aria-label="Athlex fitness collection"
      style={{
        backgroundImage: `url(${process.env.PUBLIC_URL}/img/home-navbar-img.jpeg)`,
      }}
    />
  );
}
