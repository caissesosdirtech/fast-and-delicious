import "./Footer.css";

export default function Footer() {
  const annee = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <div className="app-footer-inner">

        <div className="app-footer-copyright">
          <span>© {annee} · Fast &amp; Delicious · Tous droits réservés</span>
          <span className="footer-sep" aria-hidden="true">|</span>
          <span>
            Conçu et développé par{" "}
            <a
              className="app-footer-link app-footer-dmt"
              href="https://deepmindtech.netlify.app/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Deep Mind Technologie
            </a>
          </span>
        </div>

      </div>
    </footer>
  );
}
