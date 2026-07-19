import { Fragment, useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Accordion from "react-bootstrap/Accordion";
import SEO from "../../components/seo";
import LayoutOne from "../../layouts/LayoutOne";
import Breadcrumb from "../../wrappers/breadcrumb/Breadcrumb";
import {
  fetchProfile, updateProfile, logout, selectIsLoggedIn, clearAuthError,
} from "../../store/slices/auth-slice";
import {
  fetchAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress,
} from "../../store/slices/address-slice";
import { useStore } from "../../context/StoreContext";
import AddressForm from "../../components/address/AddressForm";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const toLocal = (p) => (p || "").replace(/^(\+254|254|0)/, "");
const toE164  = (p) => p ? `+254${p.replace(/\D/g, "")}` : "";

const EMPTY_FORM = {
  label: "", recipientName: "", phoneNumber: "",
  county: "", city: "", streetAddress: "", postalCode: "",
  isDefault: false,
};

// ─── Address Card ─────────────────────────────────────────────────────────────

const AddressCard = ({ addr, onEdit, onDelete, onSetDefault, loading }) => (
  <div style={{
    border: `1px solid ${addr.isDefault ? "#333" : "#e5e5e5"}`,
    borderRadius: 6, padding: "16px 18px", marginBottom: 12, position: "relative",
  }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
      {addr.label && (
        <span style={{
          fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
          background: "#f5f5f5", padding: "2px 8px", borderRadius: 20,
        }}>
          {addr.label.toUpperCase()}
        </span>
      )}
      {addr.isDefault && (
        <span style={{
          fontSize: 11, fontWeight: 700, letterSpacing: 0.5, color: "#fff",
          background: "#333", padding: "2px 8px", borderRadius: 20,
        }}>
          DEFAULT
        </span>
      )}
    </div>
    <p style={{ margin: "0 0 2px", fontWeight: 600 }}>{addr.recipientName}</p>
    <p style={{ margin: "0 0 2px", fontSize: 13, color: "#555" }}>{addr.streetAddress}, {addr.city}</p>
    {addr.county && (
      <p style={{ margin: "0 0 2px", fontSize: 13, color: "#555" }}>
        {addr.county}{addr.postalCode ? `, ${addr.postalCode}` : ""}
      </p>
    )}
    <p style={{ margin: "0 0 10px", fontSize: 13, color: "#555" }}>{addr.phoneNumber}</p>

    <div style={{ display: "flex", gap: 12, borderTop: "1px solid #f0f0f0", paddingTop: 10 }}>
      {!addr.isDefault && (
        <button
          onClick={() => onSetDefault(addr.id)}
          disabled={loading}
          style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 12, color: "#666" }}
        >
          Set as Default
        </button>
      )}
      <button
        onClick={() => onEdit(addr)}
        style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 12, color: "#333", fontWeight: 600 }}
      >
        Edit
      </button>
      <button
        onClick={() => onDelete(addr.id)}
        disabled={loading}
        style={{ background: "none", border: "none", padding: 0, cursor: "pointer", fontSize: 12, color: "#e74c3c" }}
      >
        Delete
      </button>
    </div>
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const MyAccount = () => {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { slug } = useStore();

  const isLoggedIn = useSelector(selectIsLoggedIn);
  const { user, loading, error } = useSelector((s) => s.auth);
  const { addresses, loading: addrLoading, error: addrError } = useSelector((s) => s.address);

  // ── Profile state ─────────────────────────────────────────
  const [firstName, setFirstName] = useState("");
  const [lastName,  setLastName]  = useState("");
  const [phone,     setPhone]     = useState("");
  const [saveMsg,   setSaveMsg]   = useState("");

  // ── Address state ─────────────────────────────────────────
  const [addrMode,    setAddrMode]    = useState("list"); // 'list' | 'add' | 'edit'
  const [editingId,   setEditingId]   = useState(null);
  const [addrForm,    setAddrForm]    = useState(EMPTY_FORM);
  const [addrFormErr, setAddrFormErr] = useState("");
  const [addrSuccess, setAddrSuccess] = useState("");

  // ── Auth guard ────────────────────────────────────────────
  useEffect(() => {
    if (!isLoggedIn) navigate(process.env.PUBLIC_URL + "/login-register");
  }, [isLoggedIn, navigate]);

  // ── Load profile + addresses ──────────────────────────────
  useEffect(() => {
    if (isLoggedIn && slug) {
      dispatch(fetchProfile({ storeSlug: slug }));
      dispatch(fetchAddresses({ storeSlug: slug }));
    }
  }, [isLoggedIn, slug, dispatch]);

  // ── Populate profile form ─────────────────────────────────
  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName   || "");
      setPhone(toLocal(user.phone));
    }
  }, [user]);

  // ── Handlers: profile ─────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    setSaveMsg("");
    const result = await dispatch(updateProfile({ storeSlug: slug, firstName, lastName, phone: toE164(phone) }));
    if (updateProfile.fulfilled.match(result)) setSaveMsg("Profile updated successfully.");
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  // ── Handlers: address ─────────────────────────────────────
  const handleAddrChange = (field, value) => {
    setAddrForm((prev) => ({ ...prev, [field]: value }));
    setAddrFormErr("");
  };

  const openAdd = () => {
    setAddrForm(EMPTY_FORM);
    setAddrFormErr("");
    setAddrSuccess("");
    setEditingId(null);
    setAddrMode("add");
  };

  const openEdit = (addr) => {
    setEditingId(addr.id);
    setAddrForm({
      label:         addr.label        || "",
      recipientName: addr.recipientName || "",
      phoneNumber:   toLocal(addr.phoneNumber || ""),
      county:        addr.county       || "",
      city:          addr.city         || "",
      streetAddress: addr.streetAddress || "",
      postalCode:    addr.postalCode   || "",
      isDefault:     addr.isDefault    || false,
    });
    setAddrFormErr("");
    setAddrSuccess("");
    setAddrMode("edit");
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setAddrFormErr("");
    const payload = {
      storeSlug: slug,
      label:         addrForm.label,
      recipientName: addrForm.recipientName,
      phoneNumber:   toE164(addrForm.phoneNumber),
      country:       "Kenya",
      county:        addrForm.county,
      city:          addrForm.city,
      streetAddress: addrForm.streetAddress,
      postalCode:    addrForm.postalCode,
      isDefault:     addrForm.isDefault,
    };

    let result;
    if (addrMode === "edit") {
      result = await dispatch(updateAddress({ ...payload, addressId: editingId }));
      if (updateAddress.fulfilled.match(result)) {
        setAddrSuccess("Address updated.");
        setAddrMode("list");
      } else {
        setAddrFormErr(result.payload || "Update failed.");
      }
    } else {
      result = await dispatch(addAddress(payload));
      if (addAddress.fulfilled.match(result)) {
        setAddrSuccess("Address saved.");
        setAddrMode("list");
      } else {
        setAddrFormErr(result.payload || "Could not save address.");
      }
    }
  };

  const handleDelete = async (addressId) => {
    if (!window.confirm("Remove this address?")) return;
    await dispatch(deleteAddress({ storeSlug: slug, addressId }));
  };

  const handleSetDefault = async (addressId) => {
    await dispatch(setDefaultAddress({ storeSlug: slug, addressId }));
  };

  if (!isLoggedIn) return null;

  return (
    <Fragment>
      <SEO titleTemplate="My Account" description="Manage your account." />
      <LayoutOne headerTop="visible">
        <Breadcrumb
          pages={[
            { label: "Home",       path: process.env.PUBLIC_URL + "/" },
            { label: "My Account", path: process.env.PUBLIC_URL + pathname },
          ]}
        />

        <div className="myaccount-area pb-80 pt-100">
          <div className="container">
            <div className="row">
              <div className="ms-auto me-auto col-lg-9">

                {/* Header */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                  <h4 style={{ margin: 0 }}>
                    Welcome, {user?.firstName} {user?.lastName}
                  </h4>
                  <button
                    onClick={handleLogout}
                    style={{ background: "none", border: "1px solid #ccc", padding: "6px 16px", cursor: "pointer", fontSize: 13 }}
                  >
                    Logout
                  </button>
                </div>

                <div className="myaccount-wrapper">
                  <Accordion defaultActiveKey="0">

                    {/* ── 1. Edit Profile ──────────────────── */}
                    <Accordion.Item eventKey="0" className="single-my-account mb-20">
                      <Accordion.Header className="panel-heading">
                        <span>1 .</span> Edit your account information
                      </Accordion.Header>
                      <Accordion.Body>
                        <div className="myaccount-info-wrapper">
                          <div className="account-info-wrapper">
                            <h4>My Account Information</h4>
                            <h5>Your Personal Details</h5>
                          </div>
                          <form onSubmit={handleSave}>
                            <div className="row">
                              <div className="col-lg-6 col-md-6">
                                <div className="billing-info">
                                  <label>First Name</label>
                                  <input
                                    type="text"
                                    value={firstName}
                                    onChange={(e) => { setFirstName(e.target.value); dispatch(clearAuthError()); setSaveMsg(""); }}
                                  />
                                </div>
                              </div>
                              <div className="col-lg-6 col-md-6">
                                <div className="billing-info">
                                  <label>Last Name</label>
                                  <input
                                    type="text"
                                    value={lastName}
                                    onChange={(e) => { setLastName(e.target.value); dispatch(clearAuthError()); setSaveMsg(""); }}
                                  />
                                </div>
                              </div>
                              <div className="col-lg-6 col-md-6">
                                <div className="billing-info">
                                  <label>Email Address</label>
                                  <input type="email" value={user?.email || ""} disabled style={{ opacity: 0.6 }} />
                                </div>
                              </div>
                              <div className="col-lg-6 col-md-6">
                                <div className="billing-info">
                                  <label>Phone</label>
                                  <div style={{ display: "flex" }}>
                                    <span style={{
                                      padding: "0 10px", lineHeight: 1,
                                      display: "flex", alignItems: "center",
                                      background: "#f5f5f5", border: "1px solid #e6e6e6",
                                      borderRight: "none", borderRadius: "4px 0 0 4px",
                                      fontSize: 13, color: "#555", whiteSpace: "nowrap",
                                    }}>
                                      🇰🇪 +254
                                    </span>
                                    <input
                                      type="tel"
                                      value={phone}
                                      onChange={(e) => {
                                        setPhone(e.target.value.replace(/\D/g, "").slice(0, 9));
                                        dispatch(clearAuthError());
                                        setSaveMsg("");
                                      }}
                                      placeholder="7XXXXXXXX"
                                      maxLength={9}
                                      style={{ borderRadius: "0 4px 4px 0", flex: 1 }}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                            {error   && <p style={{ color: "#e74c3c", fontSize: 13, marginTop: 8 }}>{error}</p>}
                            {saveMsg && <p style={{ color: "#2ecc71", fontSize: 13, marginTop: 8 }}>{saveMsg}</p>}
                            <div className="billing-back-btn">
                              <div className="billing-btn">
                                <button type="submit" disabled={loading}>
                                  {loading ? "Saving..." : "Save Changes"}
                                </button>
                              </div>
                            </div>
                          </form>
                        </div>
                      </Accordion.Body>
                    </Accordion.Item>

                    {/* ── 2. Address Book ───────────────────── */}
                    <Accordion.Item eventKey="1" className="single-my-account mb-20">
                      <Accordion.Header className="panel-heading">
                        <span>2 .</span> My Delivery Addresses
                      </Accordion.Header>
                      <Accordion.Body>
                        <div className="myaccount-info-wrapper">
                          <div className="account-info-wrapper">
                            <h4>Address Book</h4>
                            <h5>Manage your delivery addresses</h5>
                          </div>

                          {addrSuccess && (
                            <p style={{ color: "#27ae60", fontSize: 13, marginBottom: 12 }}>{addrSuccess}</p>
                          )}
                          {addrError && addrMode === "list" && (
                            <p style={{ color: "#e74c3c", fontSize: 13, marginBottom: 12 }}>{addrError}</p>
                          )}

                          {/* List view */}
                          {addrMode === "list" && (
                            <div>
                              {addrLoading && <p style={{ color: "#999", fontSize: 13 }}>Loading addresses...</p>}
                              {!addrLoading && addresses.length === 0 && (
                                <p style={{ color: "#999", fontSize: 13, marginBottom: 16 }}>
                                  No delivery addresses saved yet.
                                </p>
                              )}
                              {addresses.map((addr) => (
                                <AddressCard
                                  key={addr.id}
                                  addr={addr}
                                  loading={addrLoading}
                                  onEdit={openEdit}
                                  onDelete={handleDelete}
                                  onSetDefault={handleSetDefault}
                                />
                              ))}
                              <div className="billing-back-btn" style={{ marginTop: 8 }}>
                                <div className="billing-btn">
                                  <button type="button" onClick={openAdd}>
                                    + Add New Address
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Add / Edit form */}
                          {(addrMode === "add" || addrMode === "edit") && (
                            <div>
                              <h6 style={{ marginBottom: 16, fontWeight: 600 }}>
                                {addrMode === "edit" ? "Edit Address" : "New Address"}
                              </h6>
                              <AddressForm
                                form={addrForm}
                                onChange={handleAddrChange}
                                onSubmit={handleSaveAddress}
                                onCancel={() => { setAddrMode("list"); setAddrFormErr(""); }}
                                loading={addrLoading}
                                error={addrFormErr}
                                submitLabel={addrMode === "edit" ? "Update Address" : "Save Address"}
                              />
                            </div>
                          )}
                        </div>
                      </Accordion.Body>
                    </Accordion.Item>

                  </Accordion>
                </div>
              </div>
            </div>
          </div>
        </div>
      </LayoutOne>
    </Fragment>
  );
};

export default MyAccount;
