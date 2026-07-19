import PropTypes from "prop-types";
import { Link } from "react-router-dom";

const HeroSliderOneSingle = ({ data }) => {
  const imgSrc = data.imageUrl || (data.image ? process.env.PUBLIC_URL + data.image : null);
  const linkTo = data.buttonLink || data.url || "/shop";
  const btnText = data.buttonText || "SHOP NOW";

  return (
    <div className="single-slider slider-height-1" style={{ backgroundColor: 'var(--color-primary, #FFF8E7)' }}>
      <div className="container h-100">
        <div className="row h-100" style={{ alignItems: "stretch" }}>
          {/* Text — vertically centered in left column */}
          <div className="col-xl-6 col-lg-6 col-md-6 col-12 col-sm-6 d-flex align-items-center">
            <div className="slider-content slider-animated-1" style={{ padding: 0 }}>
              <h3 className="animated">{data.title}</h3>
              <h1 className="animated">{data.subtitle}</h1>
              <div className="slider-btn btn-hover">
                <Link className="animated" to={process.env.PUBLIC_URL + linkTo}>
                  {btnText}
                </Link>
              </div>
            </div>
          </div>

          {/* Image — anchored to bottom so feet sit at the slider base */}
          <div className="col-xl-6 col-lg-6 col-md-6 col-12 col-sm-6 d-flex align-items-end justify-content-center">
            <div className="slider-single-img slider-animated-1">
              {imgSrc && (
                <img
                  className="animated hero-sim-img"
                  src={imgSrc}
                  alt={data.title || ""}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

HeroSliderOneSingle.propTypes = {
  data: PropTypes.shape({})
};

export default HeroSliderOneSingle;
