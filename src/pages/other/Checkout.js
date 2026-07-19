import { Fragment, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { getDiscountPrice } from "../../helpers/product";
import SEO from "../../components/seo";
import LayoutOne from "../../layouts/LayoutOne";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import { selectIsLoggedIn } from "../../store/slices/auth-slice";
import {
  fetchAddresses, addAddress, selectAddress,
} from "../../store/slices/address-slice";
import { useStore } from "../../context/StoreContext";
import AddressForm from "../../components/address/AddressForm";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const toE164 = (p) => p ? `+254${p.replace(/\D/g, "")}` : "";

const EMPTY_ADDR = {
  label: "", recipientName: "", phoneNumber: "",
  county: "", city: "", streetAddress: "", postalCode: "",
  isDefault: false,
};

// ─── Saved address radio card ─────────────────────────────────────────────────

const AddressRadioCard = ({ addr, selected, onSelect }) => (
  <div
    onClick={() => onSelect(addr.id)}
    style={{
      cursor: "pointer", padding: "14px 16px",
      border: `2px solid ${selected ? "#333" : "#e5e5e5"}`,
      borderRadius: 6, marginBottom: 10,
      background: selected ? "#fafafa" : "#fff",
      transition: "border-color 0.15s",
    }}
  >
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
      <input
        type="radio"
        name="deliveryAddress"
        checked={selected}
        onChange={() => onSelect(addr.id)}
        style={{ marginTop: 4, flexShrink: 0 }}
      />
      <div>
        <div style={{ display: "flex", gap: 8, marginBottom: 4 }}>
          {addr.label && (
            <span style={{
              fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
              background: "#f0f0f0", padding: "1px 7px", borderRadius: 20,
            }}>
              {addr.label.toUpperCase()}
            </span>
          )}
          {addr.isDefault && (
            <span style={{
              fontSize: 11, fontWeight: 700, color: "#fff",
              background: "#333", padding: "1px 7px", borderRadius: 20,
            }}>
              DEFAULT
            </span>
          )}
        </div>
        <p style={{ margin: "0 0 2px", fontWeight: 600, fontSize: 14 }}>{addr.recipientName}</p>
        <p style={{ margin: "0 0 2px", fontSize: 13, color: "#555" }}>{addr.streetAddress}, {addr.city}</p>
        {addr.county && (
          <p style={{ margin: "0 0 2px", fontSize: 13, color: "#555" }}>
            {addr.county}{addr.postalCode ? `, ${addr.postalCode}` : ""}
          </p>
        )}
        <p style={{ margin: 0, fontSize: 13, color: "#555" }}>{addr.phoneNumber}</p>
      </div>
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const Checkout = () => {
  let cartTotalPrice = 0;

  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const { slug } = useStore();

  const currency    = useSelector((state) => state.currency);
  const { cartItems } = useSelector((state) => state.cart);
  const isLoggedIn  = useSelector(selectIsLoggedIn);
  const { addresses, selectedAddressId, loading: addrLoading } = useSelector((s) => s.address);

  const [orderNotes, setOrderNotes] = useState("");

  // New address form (shown when "new" is selected, or when not logged in)
  const [newAddrForm, setNewAddrForm]   = useState(EMPTY_ADDR);
  const [newAddrError, setNewAddrError] = useState("");

  // For logged-in users: which option is active — a saved address id OR "new"
  const [checkoutAddressId, setCheckoutAddressId] = useState(null);

  // Fetch saved addresses when logged in
  useEffect(() => {
    if (isLoggedIn && slug) dispatch(fetchAddresses({ storeSlug: slug }));
  }, [isLoggedIn, slug, dispatch]);

  // Default to the Redux-selected address (the default or first)
  useEffect(() => {
    if (selectedAddressId && !checkoutAddressId) {
      setCheckoutAddressId(selectedAddressId);
    }
  }, [selectedAddressId, checkoutAddressId]);

  const handleSelectAddress = (id) => {
    setCheckoutAddressId(id);
    dispatch(selectAddress(id));
  };

  const handleNewAddrChange = (field, value) => {
    setNewAddrForm((prev) => ({ ...prev, [field]: value }));
    setNewAddrError("");
  };

  const handleSaveNewAddress = async () => {
    setNewAddrError("");
    const result = await dispatch(addAddress({
      storeSlug:     slug,
      label:         newAddrForm.label,
      recipientName: newAddrForm.recipientName,
      phoneNumber:   toE164(newAddrForm.phoneNumber),
      country:       "Kenya",
      county:        newAddrForm.county,
      city:          newAddrForm.city,
      streetAddress: newAddrForm.streetAddress,
      postalCode:    newAddrForm.postalCode,
      isDefault:     newAddrForm.isDefault,
    }));
    if (addAddress.fulfilled.match(result)) {
      const newId = result.payload?.id;
      if (newId) handleSelectAddress(newId);
      setNewAddrForm(EMPTY_ADDR);
    } else {
      setNewAddrError(result.payload || "Could not save address.");
    }
  };

  return (
    <Fragment>
      <SEO titleTemplate="Checkout" description="Complete your order." />
      <LayoutOne headerTop="visible">
        <Breadcrumb
          pages={[
            { label: "Home",     path: process.env.PUBLIC_URL + "/" },
            { label: "Checkout", path: process.env.PUBLIC_URL + pathname },
          ]}
        />

        <div className="checkout-area pt-95 pb-100">
          <div className="container">
            {cartItems && cartItems.length >= 1 ? (
              <div className="row">

                {/* ── Left: Delivery details ──────────────── */}
                <div className="col-lg-7">
                  <div className="billing-info-wrap">
                    <h3>Delivery Details</h3>

                    {/* Logged-in: address picker */}
                    {isLoggedIn ? (
                      <div>
                        {addrLoading && (
                          <p style={{ color: "#999", fontSize: 13, marginBottom: 12 }}>
                            Loading your addresses...
                          </p>
                        )}

                        {/* Saved addresses */}
                        {addresses.map((addr) => (
                          <AddressRadioCard
                            key={addr.id}
                            addr={addr}
                            selected={checkoutAddressId === addr.id}
                            onSelect={handleSelectAddress}
                          />
                        ))}

                        {/* "Ship to a different address" — only shown when user has saved addresses */}
                        {addresses.length > 0 && (
                          <div
                            onClick={() => handleSelectAddress("new")}
                            style={{
                              cursor: "pointer", padding: "14px 16px",
                              border: `2px solid ${checkoutAddressId === "new" ? "#333" : "#e5e5e5"}`,
                              borderRadius: 6, marginBottom: 10,
                              background: checkoutAddressId === "new" ? "#fafafa" : "#fff",
                              transition: "border-color 0.15s",
                            }}
                          >
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <input
                                type="radio"
                                name="deliveryAddress"
                                checked={checkoutAddressId === "new"}
                                onChange={() => handleSelectAddress("new")}
                                style={{ flexShrink: 0 }}
                                readOnly
                              />
                              <span style={{ fontSize: 14, fontWeight: 600 }}>
                                Ship to a different address
                              </span>
                            </div>
                          </div>
                        )}

                        {/* New address form — shown when "new" is selected OR no saved addresses */}
                        {checkoutAddressId === "new" && (
                          <AddressForm
                            form={newAddrForm}
                            onChange={handleNewAddrChange}
                            onSubmit={handleSaveNewAddress}
                            submitLabel="Save & Use This Address"
                            checkboxLabel="Save this address to my account"
                            loading={addrLoading}
                            error={newAddrError}
                          />
                        )}
                      </div>
                    ) : (
                      /* Guest: plain form, no save button */
                      <AddressForm
                        form={newAddrForm}
                        onChange={handleNewAddrChange}
                        loading={false}
                        error={newAddrError}
                      />
                    )}

                    {/* Order notes */}
                    <div className="additional-info-wrap" style={{ marginTop: 24 }}>
                      <h4>Additional information</h4>
                      <div className="additional-info">
                        <label>Order notes</label>
                        <textarea
                          placeholder="Special notes for delivery, e.g. gate code, landmarks."
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* ── Right: Order summary ─────────────────── */}
                <div className="col-lg-5">
                  <div className="your-order-area">
                    <h3>Your order</h3>
                    <div className="your-order-wrap gray-bg-4">
                      <div className="your-order-product-info">
                        <div className="your-order-top">
                          <ul>
                            <li>Product</li>
                            <li>Total</li>
                          </ul>
                        </div>
                        <div className="your-order-middle">
                          <ul>
                            {cartItems.map((cartItem, key) => {
                              const discountedPrice = getDiscountPrice(cartItem.price, cartItem.discount);
                              const finalProductPrice    = (cartItem.price * currency.currencyRate).toFixed(2);
                              const finalDiscountedPrice = discountedPrice
                                ? (discountedPrice * currency.currencyRate).toFixed(2)
                                : null;

                              discountedPrice != null
                                ? (cartTotalPrice += finalDiscountedPrice * cartItem.quantity)
                                : (cartTotalPrice += finalProductPrice  * cartItem.quantity);

                              return (
                                <li key={key}>
                                  <span className="order-middle-left">
                                    {cartItem.name} × {cartItem.quantity}
                                  </span>
                                  <span className="order-price">
                                    {finalDiscountedPrice
                                      ? currency.currencySymbol + (finalDiscountedPrice * cartItem.quantity).toFixed(2)
                                      : currency.currencySymbol + (finalProductPrice   * cartItem.quantity).toFixed(2)}
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                        <div className="your-order-bottom">
                          <ul>
                            <li className="your-order-shipping">Shipping</li>
                            <li>Calculated at confirmation</li>
                          </ul>
                        </div>
                        <div className="your-order-total">
                          <ul>
                            <li className="order-total">Total</li>
                            <li>{currency.currencySymbol + cartTotalPrice.toFixed(2)}</li>
                          </ul>
                        </div>
                      </div>
                      <div className="payment-method" />
                    </div>
                    <div className="place-order mt-25">
                      <button className="btn-hover">Place Order</button>
                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="row">
                <div className="col-lg-12">
                  <div className="item-empty-area text-center">
                    <div className="item-empty-area__icon mb-30">
                      <i className="pe-7s-cash" />
                    </div>
                    <div className="item-empty-area__text">
                      No items in cart to checkout.{" "}
                      <Link to={process.env.PUBLIC_URL + "/shop"}>Shop Now</Link>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </LayoutOne>
    </Fragment>
  );
};

export default Checkout;
