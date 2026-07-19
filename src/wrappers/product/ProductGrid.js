import { Fragment } from "react";
import PropTypes from "prop-types";
import { useSelector } from "react-redux";
import { getProducts } from "../../helpers/product";
import ProductGridSingle from "../../components/product/ProductGridSingle";

const ProductGrid = ({
  spaceBottomClass,
  category,
  type,
  limit,
  productList,
  loading: externalLoading,
}) => {
  const { products, loading: storeLoading } = useSelector((state) => state.product);
  const currency = useSelector((state) => state.currency);
  const { cartItems } = useSelector((state) => state.cart);
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const { compareItems } = useSelector((state) => state.compare);

  const loading = externalLoading ?? storeLoading;

  // If productList is passed (from homepage tabs), use it directly.
  // Otherwise fall back to Redux products filtered by category/type (shop page).
  const prods = productList != null
    ? productList.slice(0, limit ?? productList.length)
    : getProducts(products, category, type, limit);

  if (loading) {
    return (
      <Fragment>
        {[...Array(4)].map((_, i) => (
          <div className="col-xl-3 col-md-6 col-lg-4 col-sm-6" key={i}>
            <div className="product-wrap mb-25">
              <div
                className="product-img"
                style={{ background: "#f5f5f5", height: 280, borderRadius: 4 }}
              />
              <div className="product-content text-center mt-2">
                <div style={{ background: "#f5f5f5", height: 14, borderRadius: 4, margin: "8px auto", width: "70%" }} />
                <div style={{ background: "#f5f5f5", height: 14, borderRadius: 4, margin: "4px auto", width: "40%" }} />
              </div>
            </div>
          </div>
        ))}
      </Fragment>
    );
  }

  if (!prods || prods.length === 0) {
    return (
      <div className="col-12 text-center py-5">
        <p style={{ color: "#999", fontSize: 15 }}>No products found.</p>
      </div>
    );
  }

  return (
    <Fragment>
      {prods.map(product => (
        <div className="col-xl-3 col-md-6 col-lg-4 col-sm-6" key={product.id}>
          <ProductGridSingle
            spaceBottomClass={spaceBottomClass}
            product={product}
            currency={currency}
            cartItem={cartItems.find((item) => item.id === product.id)}
            wishlistItem={wishlistItems.find((item) => item.id === product.id)}
            compareItem={compareItems.find((item) => item.id === product.id)}
          />
        </div>
      ))}
    </Fragment>
  );
};

ProductGrid.propTypes = {
  spaceBottomClass: PropTypes.string,
  category: PropTypes.string,
  type: PropTypes.string,
  limit: PropTypes.number,
  productList: PropTypes.array,
  loading: PropTypes.bool,
};

export default ProductGrid;
