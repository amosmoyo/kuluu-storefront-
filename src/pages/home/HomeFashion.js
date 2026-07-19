import { Fragment, useEffect } from "react";
import { useDispatch } from "react-redux";
import SEO from "../../components/seo";
import LayoutOne from "../../layouts/LayoutOne";
import HeroSliderOne from "../../wrappers/hero-slider/HeroSliderOne";
import FeatureIcon from "../../wrappers/feature-icon/FeatureIcon";
import TabProduct from "../../wrappers/product/TabProduct";
import BlogFeatured from "../../wrappers/blog-featured/BlogFeatured";
import { useStore } from "../../context/StoreContext";
import { fetchNewArrivals, fetchBestSellers, fetchSaleItems } from "../../store/slices/product-slice";

const HomeFashion = () => {
  const dispatch = useDispatch();
  const { storeConfig, slug } = useStore();

  useEffect(() => {
    if (slug) {
      dispatch(fetchNewArrivals({ storeSlug: slug }));
      dispatch(fetchBestSellers({ storeSlug: slug }));
      dispatch(fetchSaleItems({ storeSlug: slug }));
    }
  }, [slug, dispatch]);

  return (
    <Fragment>
      <SEO
        titleTemplate={storeConfig?.storeName || "Fashion Home"}
        description={storeConfig?.about || "Fashion home of flone react minimalist eCommerce template."}
      />
      <LayoutOne
        headerContainerClass="container-fluid"
        headerPaddingClass="header-padding-1"
      >
        {/* hero slider — uses storeConfig.heroSlides if available, static JSON otherwise */}
        <HeroSliderOne slides={storeConfig?.heroSlides} />

        {/* featured icon */}
        <FeatureIcon spaceTopClass="pt-100" spaceBottomClass="pb-60" />

        {/* tab product */}
        <TabProduct spaceBottomClass="pb-60" />

        {/* blog featured */}
        <BlogFeatured spaceBottomClass="pb-55" />
      </LayoutOne>
    </Fragment>
  );
};

export default HomeFashion;
