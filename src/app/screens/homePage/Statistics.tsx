import { Container } from "@mui/material";

export default function Statistics() {
  return (
    <section className="home-statistics" aria-labelledby="statistics-title">
      <Container className="home-statistics-inner">
        <span className="section-kicker">Athlex, in motion</span>
        <h2 id="statistics-title">Built around your training.</h2>
        <p>Store statistics will appear here when verified data is available.</p>
      </Container>
    </section>
  );
}
