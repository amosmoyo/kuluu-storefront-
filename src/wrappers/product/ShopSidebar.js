import PropTypes from "prop-types";
import clsx from "clsx";
import ShopSearch from "../../components/product/ShopSearch";
import ShopCategories from "../../components/product/ShopCategories";
import ShopColor from "../../components/product/ShopColor";
import ShopSize from "../../components/product/ShopSize";
import ShopTag from "../../components/product/ShopTag";

const ShopSidebar = ({ storeFilters, getSortParams, onSearch, sideSpaceClass }) => {
  const categories = storeFilters?.categories ?? [];
  const colors     = storeFilters?.colors     ?? [];
  const sizes      = storeFilters?.sizes      ?? [];
  const tags       = storeFilters?.tags       ?? [];

  return (
    <div className={clsx("sidebar-style", sideSpaceClass)}>
      <ShopSearch onSearch={onSearch} />

      <ShopCategories categories={categories} getSortParams={getSortParams} />

      <ShopColor colors={colors} getSortParams={getSortParams} />

      <ShopSize sizes={sizes} getSortParams={getSortParams} />

      <ShopTag tags={tags} getSortParams={getSortParams} />
    </div>
  );
};

ShopSidebar.propTypes = {
  getSortParams: PropTypes.func,
  storeFilters: PropTypes.shape({
    categories: PropTypes.array,
    colors: PropTypes.array,
    sizes: PropTypes.array,
    tags: PropTypes.array,
  }),
  onSearch: PropTypes.func,
  sideSpaceClass: PropTypes.string,
};

export default ShopSidebar;
