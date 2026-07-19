import PropTypes from "prop-types";
import clsx from "clsx";
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";
import FooterCopyright from "../../components/footer/FooterCopyright";
import FooterNewsletter from "../../components/footer/FooterNewsletter";

const SOCIAL_KEYS = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook",  label: "Facebook" },
  { key: "twitter",   label: "Twitter" },
  { key: "tikTok",    label: "TikTok" },
  { key: "youTube",   label: "Youtube" },
  { key: "whatsApp",  label: "WhatsApp" },
];

const ensureHttps = (url) => {
  if (!url) return null;
  return url.startsWith("http") ? url : `https://${url}`;
};

const FooterOne = ({
  backgroundColorClass,
  spaceTopClass,
  spaceBottomClass,
  spaceLeftClass,
  spaceRightClass,
  containerClass,
  extraFooterClass,
  sideMenu
}) => {
  const { storeConfig } = useStore();

  const storeName = storeConfig?.storeName;
  const logoUrl   = storeConfig?.logoUrl;

  const socialLinks = SOCIAL_KEYS
    .map(s => ({ ...s, url: ensureHttps(storeConfig?.[s.key]) }))
    .filter(s => s.url);

  // About Us links from storeConfig if provided, else defaults
  const aboutLinks = storeConfig?.aboutLinks ?? [
    { label: "About us",       to: "/about" },
    { label: "Contact",        to: "/contact" },
    { label: "Orders tracking", to: "#/" },
  ];

  // Useful links from storeConfig if provided, else defaults
  const usefulLinks = storeConfig?.usefulLinks ?? [
    { label: "Returns",        to: "#/" },
    { label: "Support Policy", to: "#/" },
    { label: "Size guide",     to: "#/" },
    { label: "FAQs",           to: "#/" },
  ];

  return (
    <footer className={clsx("footer-area", backgroundColorClass, spaceTopClass, spaceBottomClass, extraFooterClass, spaceLeftClass, spaceRightClass)}>
      <div className={containerClass || "container"}>
        <div className="row">

          {/* Copyright / Logo — col-3 so store name has room */}
          <div className="col-lg-3 col-sm-6">
            <FooterCopyright
              storeName={storeName}
              logoUrl={logoUrl}
              spaceBottomClass="mb-30"
            />
          </div>

          {/* About Us */}
          <div className="col-lg-2 col-sm-6">
            <div className="footer-widget mb-30">
              <div className="footer-title">
                <h3>ABOUT US</h3>
              </div>
              <div className="footer-list">
                <ul>
                  {aboutLinks.map((link, i) => (
                    <li key={i}>
                      {link.href ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
                      ) : (
                        <Link to={process.env.PUBLIC_URL + link.to}>{link.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Useful Links */}
          <div className="col-lg-2 col-sm-6">
            <div className="footer-widget mb-30">
              <div className="footer-title">
                <h3>USEFUL LINKS</h3>
              </div>
              <div className="footer-list">
                <ul>
                  {usefulLinks.map((link, i) => (
                    <li key={i}>
                      {link.href ? (
                        <a href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>
                      ) : (
                        <Link to={process.env.PUBLIC_URL + link.to}>{link.label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Follow Us — only rendered when storeConfig has social links */}
          {socialLinks.length > 0 && (
            <div className="col-lg-2 col-sm-6">
              <div className="footer-widget mb-30">
                <div className="footer-title">
                  <h3>FOLLOW US</h3>
                </div>
                <div className="footer-list">
                  <ul>
                    {socialLinks.map(s => (
                      <li key={s.key}>
                        <a href={s.url} target="_blank" rel="noopener noreferrer">
                          {s.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Newsletter — takes remaining space */}
          <div className="col-lg-3 col-sm-6">
            <FooterNewsletter
              spaceBottomClass="mb-30"
              sideMenu={sideMenu}
            />
          </div>

        </div>
      </div>
    </footer>
  );
};

FooterOne.propTypes = {
  backgroundColorClass: PropTypes.string,
  containerClass: PropTypes.string,
  extraFooterClass: PropTypes.string,
  sideMenu: PropTypes.bool,
  spaceBottomClass: PropTypes.string,
  spaceTopClass: PropTypes.string,
  spaceLeftClass: PropTypes.string,
  spaceRightClass: PropTypes.string
};

export default FooterOne;
