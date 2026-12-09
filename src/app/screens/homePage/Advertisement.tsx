import { Link } from "react-router-dom";

export default function Advertisement() {
  return (
    <section
      className="athlex-campaign"
      aria-label="Athlex training essentials"
    >
      <div
        className="athlex-campaign-visual"
        role="img"
        aria-label="Athlex training essentials"
        style={{
          //@ts-ignore
          backgroundImage: `url(${process.env.PUBLIC_URL}/img/IMG_3090.PNG)`,
        }}
      />
      <div className="athlex-campaign-content">
        <span className="section-kicker">Made to move with you</span>
        <h2>
          Show up.
          <br />
          Move forward.
        </h2>
        <p>Training essentials for every body and every kind of progress.</p>
        <Link className="button-lime" to="/products">
          Shop the collection <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
