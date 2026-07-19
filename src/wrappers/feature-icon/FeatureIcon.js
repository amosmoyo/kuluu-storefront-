import PropTypes from "prop-types";
import clsx from "clsx";
import { useStore } from "../../context/StoreContext";
import FeatureIconSingle from "../../components/feature-icon/FeatureIconSingle";

const BADGE_MAP = {
  shipping: { image: "/assets/img/icon-img/support-1.png", title: "Free Shipping" },
  support:  { image: "/assets/img/icon-img/support-2.png", title: "Support 24/7"  },
  returns:  { image: "/assets/img/icon-img/support-3.png", title: "Money Return"  },
  discount: { image: "/assets/img/icon-img/support-4.png", title: "Order Discount" },
};

const FeatureIcon = ({ spaceTopClass, spaceBottomClass }) => {
  const { storeConfig } = useStore();

  const badges = storeConfig?.badges
    ?.filter(b => b.enabled && BADGE_MAP[b.type])
    .map(b => ({
      id:       b.type,
      image:    BADGE_MAP[b.type].image,
      title:    BADGE_MAP[b.type].title,
      subtitle: b.subtitle,
    }));

  if (!badges?.length) return null;

  return (
    <div className={clsx("support-area", spaceTopClass, spaceBottomClass)}>
      <div className="container">
        <div className="row">
          {badges.map(badge => (
            <div className="col-lg-3 col-sm-6" key={badge.id}>
              <FeatureIconSingle singleFeature={badge} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

FeatureIcon.propTypes = {
  spaceBottomClass: PropTypes.string,
  spaceTopClass: PropTypes.string,
};

export default FeatureIcon;
