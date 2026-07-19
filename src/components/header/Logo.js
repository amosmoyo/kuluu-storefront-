import clsx from "clsx";
import { Link } from "react-router-dom";
import { useStore } from "../../context/StoreContext";

const Logo = ({ logoClass }) => {
  const { storeConfig } = useStore();
  const storeName = storeConfig?.storeName;
  const logoUrl   = storeConfig?.logoUrl;

  return (
    <div className={clsx(logoClass)}>
      <Link to={process.env.PUBLIC_URL + "/"}>
        {logoUrl ? (
          <img alt={storeName || "Store"} src={logoUrl} style={{ maxHeight: 44 }} />
        ) : (
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: 0.5 }}>
            {storeName || ""}
          </span>
        )}
      </Link>
    </div>
  );
};

export default Logo;
