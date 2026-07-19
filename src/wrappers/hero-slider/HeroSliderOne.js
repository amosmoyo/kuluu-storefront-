import PropTypes from "prop-types";
import { EffectFade } from 'swiper';
import Swiper, { SwiperSlide } from "../../components/swiper";
import staticSlides from "../../data/hero-sliders/hero-slider-one.json";
import HeroSliderOneSingle from "../../components/hero-slider/HeroSliderOneSingle.js";

const params = {
  effect: "fade",
  fadeEffect: { crossFade: true },
  modules: [EffectFade],
  loop: true,
  speed: 1000,
  navigation: true
};

const HeroSliderOne = ({ slides }) => {
  const data = slides && slides.length > 0 ? slides : staticSlides;

  return (
    <div className="slider-area">
      <div className="slider-active nav-style-1">
        {data && (
          <Swiper options={params}>
            {data.map((single, key) => (
              <SwiperSlide key={key}>
                <HeroSliderOneSingle data={single} />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </div>
  );
};

HeroSliderOne.propTypes = {
  slides: PropTypes.array
};

export default HeroSliderOne;
