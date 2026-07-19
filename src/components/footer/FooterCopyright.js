import PropTypes from "prop-types";
import clsx from "clsx";
import { Link } from "react-router-dom";

const FooterCopyright = ({ storeName, logoUrl, spaceBottomClass, colorClass }) => {
  return (
    <div className={clsx("copyright", spaceBottomClass, colorClass)}>
      <div className="footer-logo">
        <Link to={process.env.PUBLIC_URL + "/"}>
          {logoUrl ? (
            <img alt={storeName || "Store"} src={logoUrl} style={{ maxHeight: 40 }} />
          ) : (
            <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 1 }}>
              {storeName || "Kuluu"}
            </span>
          )}
        </Link>
      </div>
      <p>
        &copy; {new Date().getFullYear()}{" "}
        <strong>{storeName || "Kuluu"}</strong>
        .<br /> All Rights Reserved
      </p>
    </div>
  );
};

FooterCopyright.propTypes = {
  storeName: PropTypes.string,
  logoUrl: PropTypes.string,
  spaceBottomClass: PropTypes.string,
  colorClass: PropTypes.string,
};

export default FooterCopyright;
