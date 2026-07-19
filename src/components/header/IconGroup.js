import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import clsx from "clsx";
import MenuCart from "./sub-components/MenuCart";
import { selectIsLoggedIn, logout } from "../../store/slices/auth-slice";

const IconGroup = ({ iconWhiteClass }) => {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector(selectIsLoggedIn);

  const handleClick = e => {
    e.currentTarget.nextSibling.classList.toggle("active");
  };

  const closeDropdown = (e) => {
    e.currentTarget.classList.remove("active");
  };

  const triggerMobileMenu = () => {
    const offcanvasMobileMenu = document.querySelector("#offcanvas-mobile-menu");
    offcanvasMobileMenu.classList.add("active");
  };

  const { compareItems }  = useSelector((state) => state.compare);
  const { wishlistItems } = useSelector((state) => state.wishlist);
  const { cartItems }     = useSelector((state) => state.cart);

  return (
    <div className={clsx("header-right-wrap", iconWhiteClass)}>

      {/* Search */}
      <div className="same-style header-search d-none d-lg-block">
        <button className="search-active" onClick={e => handleClick(e)}>
          <i className="pe-7s-search" />
        </button>
        <div className="search-content">
          <form action="#">
            <input type="text" placeholder="Search" />
            <button className="button-search">
              <i className="pe-7s-search" />
            </button>
          </form>
        </div>
      </div>

      {/* Account */}
      <div className="same-style account-setting d-none d-lg-block">
        <button className="account-setting-active" onClick={e => handleClick(e)}>
          <i className="pe-7s-user-female" />
        </button>
        <div className="account-dropdown" onClick={closeDropdown}>
          <ul>
            {isLoggedIn ? (
              <>
                <li>
                  <Link to={process.env.PUBLIC_URL + "/my-account"}>My Account</Link>
                </li>
                <li>
                  <button
                    onClick={() => dispatch(logout())}
                    style={{ background: "none", border: "none", padding: 0, cursor: "pointer", font: "inherit" }}
                  >
                    Logout
                  </button>
                </li>
              </>
            ) : (
              <>
                <li>
                  <Link to={process.env.PUBLIC_URL + "/login-register?tab=login"}>Login</Link>
                </li>
                <li>
                  <Link to={process.env.PUBLIC_URL + "/login-register?tab=register"}>Register</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>

      {/* Compare */}
      <div className="same-style header-compare">
        <Link to={process.env.PUBLIC_URL + "/compare"}>
          <i className="pe-7s-shuffle" />
          <span className="count-style" style={{ background: "#e74c3c" }}>
            {compareItems?.length || 0}
          </span>
        </Link>
      </div>

      {/* Wishlist */}
      <div className="same-style header-wishlist">
        <Link to={process.env.PUBLIC_URL + "/wishlist"}>
          <i className="pe-7s-like" />
          <span className="count-style" style={{ background: "#e74c3c" }}>
            {wishlistItems?.length || 0}
          </span>
        </Link>
      </div>

      {/* Cart — dropdown on desktop, link on mobile */}
      <div className="same-style cart-wrap d-none d-lg-block">
        <button className="icon-cart" onClick={e => handleClick(e)}>
          <i className="pe-7s-shopbag" />
          <span className="count-style" style={{ background: "#e74c3c" }}>
            {cartItems?.length || 0}
          </span>
        </button>
        <MenuCart />
      </div>
      <div className="same-style cart-wrap d-block d-lg-none">
        <Link className="icon-cart" to={process.env.PUBLIC_URL + "/cart"}>
          <i className="pe-7s-shopbag" />
          <span className="count-style" style={{ background: "#e74c3c" }}>
            {cartItems?.length || 0}
          </span>
        </Link>
      </div>

      {/* Mobile menu trigger */}
      <div className="same-style mobile-off-canvas d-block d-lg-none">
        <button className="mobile-aside-button" onClick={() => triggerMobileMenu()}>
          <i className="pe-7s-menu" />
        </button>
      </div>

    </div>
  );
};

IconGroup.propTypes = {
  iconWhiteClass: PropTypes.string,
};

export default IconGroup;
