export default function HeroBanner() {
  return (
    <div
      className="athlex-page-hero"
      role="img"
      aria-label="Athlex fitness collection"
      style={{
        backgroundImage: `url(${process.env.PUBLIC_URL}/img/home-navbar-img.jpeg)`,
      }}
    />
  );
}
