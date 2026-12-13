import { Link } from "react-router-dom";
import styled from "styled-components"; //@ts-ignore
import "../../../css/footer.css";

const FooterSurface = styled.footer`
  width: 100%;
  background: var(--athlex-primary, #29343d);
  color: #f6f8fa;
`;

const socialLinks = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "Facebook", href: "https://www.facebook.com/" },
  { label: "YouTube", href: "https://www.youtube.com/" },
];

export default function Footer() {
  return (
    <FooterSurface className="athlex-footer">
      <div className="athlex-footer-inner">
        <div className="athlex-footer-top">
          <div className="athlex-footer-brand">
            <Link to="/" className="athlex-wordmark footer-wordmark" aria-label="Athlex home">
              <img
                src={`${process.env.PUBLIC_URL}/icons/athlex-logo.svg`}
                width="123"
                height="32"
                alt="Athlex"
              />
            </Link>
            <p>
              Performance essentials for every body, every session, and every
              next step.
            </p>
          </div>

          <nav className="athlex-footer-nav" aria-label="Footer navigation">
            <h2>Explore</h2>
            <Link to="/products">Shop all</Link>
            <Link to="/orders">Orders</Link>
            <Link to="/member-page">My account</Link>
            <Link to="/help">Help center</Link>
          </nav>

          <div className="athlex-footer-contact">
            <h2>Contact</h2>
            <a href="mailto:devexuz@gmail.com">athlex@gmail.com</a>
            <a href="tel:+97145547777">010 8213 6916</a>
            <p>S.Korea, Seoul</p>
          </div>

          <nav className="athlex-footer-social" aria-label="Social media">
            <h2>Follow</h2>
            {socialLinks.map((social) => (
              <a
                href={social.href}
                key={social.label}
                target="_blank"
                rel="noreferrer"
              >
                {social.label} <span aria-hidden="true">↗</span>
              </a>
            ))}
          </nav>
        </div>

        <div className="athlex-footer-bottom">
          <span>© {new Date().getFullYear()} Athlex</span>
          <span>Built for the work you put in.</span>
        </div>
      </div>
    </FooterSurface>
  );
}
