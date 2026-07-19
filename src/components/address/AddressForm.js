const AddressForm = ({
  form,
  onChange,
  onSubmit,
  onCancel,
  loading = false,
  error = "",
  submitLabel = "Save Address",
  checkboxLabel = "Set as default delivery address",
}) => (
  <form onSubmit={onSubmit}>
    <div className="row">

      <div className="col-lg-6 col-md-6">
        <div className="billing-info">
          <label>Recipient Name *</label>
          <input
            type="text"
            placeholder="Full name"
            value={form.recipientName}
            onChange={(e) => onChange("recipientName", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="col-lg-6 col-md-6">
        <div className="billing-info">
          <label>Phone *</label>
          <div style={{ display: "flex" }}>
            <span style={{
              padding: "0 10px", display: "flex", alignItems: "center",
              background: "#f5f5f5", border: "1px solid #e6e6e6",
              borderRight: "none", borderRadius: "4px 0 0 4px",
              fontSize: 13, color: "#555", whiteSpace: "nowrap",
            }}>
              🇰🇪 +254
            </span>
            <input
              type="tel"
              value={form.phoneNumber}
              onChange={(e) => onChange("phoneNumber", e.target.value.replace(/\D/g, "").slice(0, 9))}
              placeholder="7XXXXXXXX"
              maxLength={9}
              required
              style={{ borderRadius: "0 4px 4px 0", flex: 1 }}
            />
          </div>
        </div>
      </div>

      <div className="col-lg-12">
        <div className="billing-info">
          <label>Street Address *</label>
          <input
            type="text"
            placeholder="House number and street name"
            value={form.streetAddress}
            onChange={(e) => onChange("streetAddress", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="col-lg-6 col-md-6">
        <div className="billing-info">
          <label>City *</label>
          <input
            type="text"
            placeholder="e.g. Westlands"
            value={form.city}
            onChange={(e) => onChange("city", e.target.value)}
            required
          />
        </div>
      </div>

      <div className="col-lg-6 col-md-6">
        <div className="billing-info">
          <label>
            County{" "}
            <span style={{ fontWeight: 400, color: "#999" }}>(optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Nairobi"
            value={form.county}
            onChange={(e) => onChange("county", e.target.value)}
          />
        </div>
      </div>

      <div className="col-lg-6 col-md-6">
        <div className="billing-info">
          <label>
            Postal Code{" "}
            <span style={{ fontWeight: 400, color: "#999" }}>(optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. 00100"
            value={form.postalCode}
            onChange={(e) => onChange("postalCode", e.target.value)}
          />
        </div>
      </div>

      <div className="col-lg-6 col-md-6">
        <div className="billing-info">
          <label>
            Label{" "}
            <span style={{ fontWeight: 400, color: "#999" }}>(optional)</span>
          </label>
          <input
            type="text"
            placeholder="e.g. Home, Office"
            value={form.label}
            onChange={(e) => onChange("label", e.target.value)}
          />
        </div>
      </div>

      <div className="col-lg-12">
        <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "12px 0 16px" }}>
          <input
            id="addrIsDefault"
            type="checkbox"
            checked={form.isDefault}
            onChange={(e) => onChange("isDefault", e.target.checked)}
            style={{ width: 16, height: 16, flexShrink: 0, cursor: "pointer" }}
          />
          <label htmlFor="addrIsDefault" style={{ margin: 0, fontSize: 13, cursor: "pointer" }}>
            {checkboxLabel}
          </label>
        </div>
      </div>

    </div>

    {error && (
      <p style={{ color: "#e74c3c", fontSize: 13, marginBottom: 12 }}>{error}</p>
    )}

    {onSubmit && (
      <div className="billing-back-btn">
        <div className="billing-btn" style={{ display: "flex", gap: 12 }}>
          <button type="submit" disabled={loading}>
            {loading ? "Saving..." : submitLabel}
          </button>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              style={{
                background: "none", border: "1px solid #ccc",
                padding: "10px 20px", cursor: "pointer", fontSize: 13,
              }}
            >
              Cancel
            </button>
          )}
        </div>
      </div>
    )}
  </form>
);

export default AddressForm;
