"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/sections/Footer";
import {
  Upload,
  X,
  MessageCircle,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Check,
  FileImage,
  RotateCcw,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/utils";

/* ── Data ─────────────────────────────────────────────────── */

const garmentStyles = [
  {
    id: "oversized",
    label: "Oversized Tee",
    gsm: "180 GSM combed",
    price: 400,
    img: "/images/categories/tshirt.png",
  },
  {
    id: "regular",
    label: "Regular Tee",
    gsm: "160 GSM combed",
    price: 300,
    img: "/images/categories/tshirt.png",
  },
  {
    id: "hoodie",
    label: "Hoodie",
    gsm: "300 GSM brushed",
    price: 1300,
    img: "/images/categories/hoodie.png",
  },
  {
    id: "polo",
    label: "Polo",
    gsm: "220 GSM pique",
    price: 500,
    img: "/images/categories/polo.png",
  },
];

const colorOptions = [
  { name: "Black", hex: "#222222" },
  { name: "White", hex: "#F8F8F8" },
  { name: "Peach", hex: "#E9987A" },
  { name: "Navy", hex: "#1E3A5F" },
  { name: "Grey", hex: "#8B8B8B" },
  { name: "Olive", hex: "#556B4E" },
  { name: "Maroon", hex: "#7C2D12" },
];

const sizes = ["S", "M", "L", "XL", "XXL", "3XL"];

const printTypes = [
  { id: "dtg", label: "DTG Print", desc: "Photo-quality digital prints" },
  { id: "screen", label: "Screen Print", desc: "Best for bulk orders" },
  { id: "embroidery", label: "Embroidery", desc: "Premium stitched logos" },
  { id: "sublimation", label: "Sublimation", desc: "Full-coverage all-over prints" },
];

const placements = [
  { id: "front-center", label: "Front Center", pos: { top: "38%", left: "50%", w: 120, h: 120 } },
  { id: "front-left", label: "Front Left Chest", pos: { top: "28%", left: "62%", w: 60, h: 60 } },
  { id: "back", label: "Full Back", pos: { top: "38%", left: "50%", w: 140, h: 140 } },
  { id: "sleeve", label: "Sleeve", pos: { top: "32%", left: "22%", w: 50, h: 50 } },
  { id: "all-over", label: "All Over", pos: { top: "50%", left: "50%", w: 200, h: 220 } },
];

const STEPS = ["Style", "Colour", "Design", "Text", "Preview", "Order"] as const;

/* ── Component ────────────────────────────────────────────── */

export default function CustomizePage() {
  const [step, setStep] = useState(0);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});
  const [selectedPrint, setSelectedPrint] = useState<string | null>(null);
  const [selectedPlacement, setSelectedPlacement] = useState<string | null>(null);
  const [designDesc, setDesignDesc] = useState("");
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [fileObj, setFileObj] = useState<File | null>(null);
  const [textOnShirt, setTextOnShirt] = useState("");
  const [textFont, setTextFont] = useState("var(--font-poppins), sans-serif");
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [deadline, setDeadline] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [previewView, setPreviewView] = useState<"Front" | "Back" | "360">("Front");

  const sectionRef = useRef<HTMLElement>(null);
  const [vis, setVis] = useState(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) { setVis(true); obs.disconnect(); } },
      { threshold: 0.05 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const garment = garmentStyles.find((g) => g.id === selectedStyle);
  const totalQty = Object.values(selectedSizes).reduce((a, b) => a + b, 0);
  const basePrice = garment?.price || 0;
  const estimatedTotal = basePrice * (totalQty || 1);
  const activeColor = colorOptions[selectedColor];
  const activePlacement = placements.find((p) => p.id === selectedPlacement);

  const toggleSize = (size: string) => {
    setSelectedSizes((prev) => {
      const copy = { ...prev };
      if (copy[size]) delete copy[size]; else copy[size] = 1;
      return copy;
    });
  };

  const updateQty = (size: string, delta: number) => {
    setSelectedSizes((prev) => {
      const copy = { ...prev };
      const next = (copy[size] || 1) + delta;
      if (next <= 0) delete copy[size]; else copy[size] = next;
      return copy;
    });
  };

  const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB
  const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf"];

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE) {
      setSubmitError("File is too large. Maximum size is 25 MB.");
      e.target.value = "";
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setSubmitError("Unsupported file type. Please upload PNG, JPEG, WebP, SVG, or PDF.");
      e.target.value = "";
      return;
    }
    setSubmitError("");
    setUploadedFile(file.name);
    setFileObj(file);
    if (file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (ev) => setUploadedPreview(ev.target?.result as string);
      reader.readAsDataURL(file);
    } else {
      setUploadedPreview(null);
    }
  }, []);

  const clearFile = () => {
    setUploadedFile(null);
    setUploadedPreview(null);
    setFileObj(null);
  };

  const canProceed = (s: number) => {
    if (s === 0) return !!selectedStyle;
    if (s === 1) return true;
    if (s === 2) return !!selectedPrint && !!selectedPlacement;
    return true;
  };

  /* ── API submission ──────────────────────────────────────── */

  const createCustomOrder = async (): Promise<string | null> => {
    if (!contactName.trim() || contactName.trim().length > 100) {
      setSubmitError("Please enter a valid name (max 100 characters).");
      return null;
    }
    const digits = contactPhone.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 12) {
      setSubmitError("Please enter a valid phone number (10-12 digits).");
      return null;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const { api, toE164, tokenStore } = await import("@/lib/api");
      const type = garment?.label || selectedStyle || "T-Shirt";
      const color = activeColor?.name || "";
      const print = printTypes.find((p) => p.id === selectedPrint);
      const placement = activePlacement;
      const sizeBreakdown = Object.entries(selectedSizes).map(([s, q]) => `${s}:${q}`).join(", ");
      const loggedIn = tokenStore.isLoggedIn;

      const created = await api.post<{ id: string; guestToken?: string }>(
        "/custom-orders",
        {
          baseType: type,
          size: sizeBreakdown || "M:1",
          quantity: totalQty || 1,
          color,
          printPlacement: placement?.label,
          printType: selectedPrint === "embroidery" ? "embroidery" : "print",
          designDescription:
            `${designDesc ? `${designDesc}\n` : ""}${textOnShirt ? `Text: ${textOnShirt}\n` : ""}Print style: ${print?.label ?? "—"}; Sizes: ${sizeBreakdown}` +
            (deadline ? `; Deadline: ${deadline}` : ""),
          ...(deadline ? { deliveryDeadline: new Date(deadline).toISOString() } : {}),
          contactName: contactName.trim(),
          contactMobile: toE164(contactPhone),
          pricingMode: "INSTANT",
        },
        { auth: loggedIn },
      );

      const guestHeaders: Record<string, string> = created.guestToken
        ? { "X-Guest-Custom-Order-Token": created.guestToken }
        : {};

      if (fileObj) {
        try {
          const up = await api.post<{ uploadUrl: string; key: string }>(
            `/custom-orders/${created.id}/upload-url`,
            { fileName: fileObj.name, contentType: fileObj.type, fileSize: fileObj.size },
            { auth: loggedIn, headers: guestHeaders },
          );
          await fetch(up.uploadUrl, { method: "PUT", headers: { "Content-Type": fileObj.type }, body: fileObj });
          await api.patch(`/custom-orders/${created.id}/attach-file`, { uploadedFileKey: up.key }, { auth: loggedIn, headers: guestHeaders });
        } catch { /* design intent is still captured in the description */ }
      }

      await api.post(`/custom-orders/${created.id}/submit`, undefined, { auth: loggedIn, headers: guestHeaders });
      setSubmittedRef(created.id);
      return created.id;
    } catch (e) {
      setSubmitError(e instanceof Error ? e.message : "Could not save your design. Try again.");
      return null;
    } finally {
      setSubmitting(false);
    }
  };

  const orderOnline = async () => {
    const id = await createCustomOrder();
    if (id) { setShowSuccess(true); window.scrollTo({ top: 0, behavior: "smooth" }); }
  };

  const orderViaWhatsApp = async () => {
    const id = await createCustomOrder();
    const ref = id ? `\nReference: ${id.slice(0, 8).toUpperCase()}` : "";
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${buildWhatsAppMsg()}${encodeURIComponent(ref)}`, "_blank");
  };

  const buildWhatsAppMsg = () => {
    const type = garment?.label || "";
    const color = activeColor?.name || "";
    const print = printTypes.find((p) => p.id === selectedPrint)?.label || "";
    const placement = activePlacement?.label || "";
    const sizeBreakdown = Object.entries(selectedSizes).map(([s, q]) => `${s}: ${q}`).join(", ");
    return encodeURIComponent(
      `Hi! I'd like to place a custom order:\n\nType: ${type}\nColor: ${color}\nPrint: ${print}\nPlacement: ${placement}\nSizes & Qty: ${sizeBreakdown}\nTotal Qty: ${totalQty}\n` +
      (textOnShirt ? `Text: ${textOnShirt}\n` : "") +
      (designDesc ? `Design Notes: ${designDesc}\n` : "") +
      (uploadedFile ? `Design File: ${uploadedFile}\n` : "") +
      (deadline ? `Deadline: ${deadline}\n` : "") +
      `\nName: ${contactName}\nPhone: ${contactPhone}\nEstimated Total: ₹${estimatedTotal.toLocaleString()}\n\nPlease confirm pricing and timeline.`,
    );
  };

  /* ── Determine what garment image to show ────────────────── */
  const garmentImg = garment?.img || "/images/categories/tshirt.png";
  const isBackView = previewView === "Back";

  /* ── Render ──────────────────────────────────────────────── */

  return (
    <>
      <Navbar />
      <main
        ref={sectionRef}
        style={{
          backgroundColor: "#FAFAFA",
          paddingTop: 72,
          minHeight: "100vh",
          opacity: vis ? 1 : 0,
          transition: "opacity 0.6s ease",
        }}
      >
        {/* Success banner */}
        {showSuccess && (
          <div style={{ maxWidth: 1200, margin: "0 auto", padding: "24px 28px 0" }}>
            <div style={{
              backgroundColor: "#ECFDF5", border: "1px solid #A7F3D0", borderRadius: 16,
              padding: "24px", display: "flex", alignItems: "center", gap: 12,
            }}>
              <Check size={28} color="#10B981" />
              <div>
                <p style={{ fontSize: 16, fontWeight: 700, color: "#065F46", margin: 0, fontFamily: "var(--font-poppins), sans-serif" }}>
                  Order Submitted!
                </p>
                <p style={{ fontSize: 13, color: "#047857", margin: "4px 0 0", fontFamily: "var(--font-poppins), sans-serif" }}>
                  We&apos;ll reach out via WhatsApp shortly with a quote.
                  {submittedRef && <> Reference: <strong>{submittedRef.slice(0, 8).toUpperCase()}</strong></>}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Split Layout ──────────────────────────────────── */}
        <div className="cz-layout">
          {/* ── LEFT PANEL ── */}
          <div className="cz-left">
            {/* Header */}
            <div style={{ marginBottom: 28 }}>
              <h1 className="cz-title">
                Design your<br />
                <span className="cz-title-script">own fit</span>
                <span style={{ color: "#E9987A", fontSize: 28, marginLeft: 6 }}>+</span>
              </h1>
            </div>

            {/* Step tabs */}
            <div className="cz-tabs">
              {STEPS.map((label, i) => {
                const active = step === i;
                const done = step > i;
                return (
                  <button
                    key={label}
                    onClick={() => (done || active) && setStep(i)}
                    className={`cz-tab ${active ? "cz-tab-active" : ""} ${done ? "cz-tab-done" : ""}`}
                    style={{ cursor: done || active ? "pointer" : "default" }}
                  >
                    {done && <Check size={12} style={{ marginRight: 4 }} />}
                    {label}
                  </button>
                );
              })}
            </div>

            {/* Step content */}
            <div className="cz-content">
              {/* STEP 0: Style */}
              {step === 0 && (
                <div>
                  <div className="cz-step-header">
                    <span className="cz-step-icon">👕</span>
                    <div>
                      <h2 className="cz-step-title">Pick a style</h2>
                      <p className="cz-step-sub">Choose the product that matches your vibe</p>
                    </div>
                  </div>
                  <div className="cz-style-grid">
                    {garmentStyles.map((g) => (
                      <button
                        key={g.id}
                        onClick={() => setSelectedStyle(g.id)}
                        className={`cz-style-card ${selectedStyle === g.id ? "cz-style-card-active" : ""}`}
                      >
                        <div className="cz-style-img-wrap">
                          <Image src={g.img} alt={g.label} width={80} height={80} style={{ objectFit: "contain" }} />
                        </div>
                        <p className="cz-style-name">{g.label}</p>
                        <p className="cz-style-gsm">{g.gsm}</p>
                        <p className="cz-style-price">₹{g.price}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 1: Colour & Size */}
              {step === 1 && (
                <div>
                  <div className="cz-step-header">
                    <span className="cz-step-icon">🎨</span>
                    <div>
                      <h2 className="cz-step-title">Pick colour & size</h2>
                      <p className="cz-step-sub">Select your preferred base colour and sizes</p>
                    </div>
                  </div>

                  <p className="cz-label">
                    Base Colour: <span style={{ fontWeight: 400, color: "#6B7280" }}>{activeColor?.name}</span>
                  </p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 28 }}>
                    {colorOptions.map((c, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedColor(i)}
                        className="cz-color-dot"
                        style={{
                          backgroundColor: c.hex,
                          border: selectedColor === i
                            ? "2.5px solid #E9987A"
                            : c.name === "White"
                              ? "1.5px solid #D1D5DB"
                              : "1.5px solid transparent",
                          boxShadow: selectedColor === i ? "0 0 0 3px rgba(233,152,122,0.2)" : "none",
                        }}
                      >
                        {selectedColor === i && (
                          <Check size={14} color={c.name === "White" ? "#1F2937" : "#fff"} />
                        )}
                      </button>
                    ))}
                  </div>

                  <p className="cz-label">Sizes & Quantity</p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                    {sizes.map((s) => {
                      const active = selectedSizes[s] !== undefined;
                      return (
                        <div key={s} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <button onClick={() => toggleSize(s)} className={`cz-size-btn ${active ? "cz-size-btn-active" : ""}`}>{s}</button>
                          {active && (
                            <div className="cz-qty-control">
                              <button onClick={() => updateQty(s, -1)} className="cz-qty-btn">−</button>
                              <span className="cz-qty-num">{selectedSizes[s]}</span>
                              <button onClick={() => updateQty(s, 1)} className="cz-qty-btn">+</button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: Design / Print */}
              {step === 2 && (
                <div>
                  <div className="cz-step-header">
                    <span className="cz-step-icon">🖨️</span>
                    <div>
                      <h2 className="cz-step-title">Print style & placement</h2>
                      <p className="cz-step-sub">How should your design be applied?</p>
                    </div>
                  </div>

                  <p className="cz-label">Print Type</p>
                  <div className="cz-print-grid">
                    {printTypes.map((p) => (
                      <button key={p.id} onClick={() => setSelectedPrint(p.id)} className={`cz-print-card ${selectedPrint === p.id ? "cz-print-card-active" : ""}`}>
                        <span className="cz-print-name">{p.label}</span>
                        <span className="cz-print-desc">{p.desc}</span>
                      </button>
                    ))}
                  </div>

                  <p className="cz-label" style={{ marginTop: 24 }}>Placement</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {placements.map((p) => (
                      <button
                        key={p.id}
                        onClick={() => {
                          setSelectedPlacement(p.id);
                          setPreviewView(p.id === "back" ? "Back" : "Front");
                        }}
                        className={`cz-placement-btn ${selectedPlacement === p.id ? "cz-placement-btn-active" : ""}`}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>

                  <p className="cz-label" style={{ marginTop: 24 }}>Upload Design <span style={{ fontWeight: 400, color: "#9CA3AF" }}>(optional)</span></p>
                  <div className="cz-upload-zone">
                    {uploadedFile ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <FileImage size={18} color="#E9987A" />
                        <span style={{ fontSize: 13, fontWeight: 500, color: "#1F2937", fontFamily: "var(--font-poppins), sans-serif" }}>{uploadedFile}</span>
                        <button onClick={clearFile} style={{ background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", display: "flex" }}>
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <label style={{ cursor: "pointer", textAlign: "center", display: "block" }}>
                        <Upload size={22} color="#E9987A" style={{ marginBottom: 6 }} />
                        <p style={{ fontSize: 12.5, color: "#6B7280", margin: 0, fontFamily: "var(--font-poppins), sans-serif" }}>Click to upload image or PDF</p>
                        <p style={{ fontSize: 10.5, color: "#9CA3AF", margin: "3px 0 0", fontFamily: "var(--font-poppins), sans-serif" }}>PNG, JPG, SVG, PDF up to 25MB</p>
                        <input type="file" accept="image/*,.pdf,.svg" onChange={handleFileChange} style={{ display: "none" }} />
                      </label>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 3: Text */}
              {step === 3 && (
                <div>
                  <div className="cz-step-header">
                    <span className="cz-step-icon">✏️</span>
                    <div>
                      <h2 className="cz-step-title">Add text</h2>
                      <p className="cz-step-sub">Add custom text to your garment</p>
                    </div>
                  </div>

                  <p className="cz-label">Text on garment</p>
                  <input
                    type="text"
                    value={textOnShirt}
                    onChange={(e) => setTextOnShirt(e.target.value)}
                    placeholder="e.g. MEXOS, Team Name, Your Brand"
                    className="cz-input"
                  />

                  <p className="cz-label" style={{ marginTop: 20 }}>Font style</p>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
                    {[
                      { label: "Sans", value: "var(--font-poppins), sans-serif" },
                      { label: "Serif", value: "var(--font-playfair), 'Playfair Display', serif" },
                      { label: "Mono", value: "'Courier New', monospace" },
                      { label: "Bold", value: "Impact, sans-serif" },
                    ].map((f) => (
                      <button
                        key={f.label}
                        onClick={() => setTextFont(f.value)}
                        className={`cz-placement-btn ${textFont === f.value ? "cz-placement-btn-active" : ""}`}
                        style={{ fontFamily: f.value, fontSize: 13 }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <p className="cz-label">Design notes <span style={{ fontWeight: 400, color: "#9CA3AF" }}>(optional)</span></p>
                  <textarea
                    value={designDesc}
                    onChange={(e) => setDesignDesc(e.target.value)}
                    placeholder="Describe your design idea, style references, colours you want..."
                    rows={4}
                    className="cz-textarea"
                  />
                </div>
              )}

              {/* STEP 4: Preview */}
              {step === 4 && (
                <div>
                  <div className="cz-step-header">
                    <span className="cz-step-icon">👁️</span>
                    <div>
                      <h2 className="cz-step-title">Preview your design</h2>
                      <p className="cz-step-sub">Review everything before placing your order</p>
                    </div>
                  </div>

                  <div className="cz-preview-summary">
                    <div className="cz-summary-row"><span>Style</span><span>{garment?.label || "—"}</span></div>
                    <div className="cz-summary-row">
                      <span>Colour</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: activeColor?.hex, display: "inline-block", border: activeColor?.name === "White" ? "1px solid #D1D5DB" : "none" }} />
                        {activeColor?.name}
                      </span>
                    </div>
                    <div className="cz-summary-row"><span>Print</span><span>{printTypes.find((p) => p.id === selectedPrint)?.label || "—"}</span></div>
                    <div className="cz-summary-row"><span>Placement</span><span>{activePlacement?.label || "—"}</span></div>
                    {textOnShirt && <div className="cz-summary-row"><span>Text</span><span>&ldquo;{textOnShirt}&rdquo;</span></div>}
                    {designDesc && <div className="cz-summary-row"><span>Notes</span><span>{designDesc.slice(0, 50)}{designDesc.length > 50 ? "..." : ""}</span></div>}
                    {uploadedFile && <div className="cz-summary-row"><span>File</span><span>{uploadedFile}</span></div>}
                    <div className="cz-summary-row">
                      <span>Sizes</span>
                      <span>{Object.entries(selectedSizes).map(([s, q]) => `${s} x ${q}`).join(", ") || "M x 1"}</span>
                    </div>
                    <div className="cz-summary-row cz-summary-total">
                      <span>Estimated Total</span>
                      <span>₹{estimatedTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: Order */}
              {step === 5 && (
                <div>
                  <div className="cz-step-header">
                    <span className="cz-step-icon">📦</span>
                    <div>
                      <h2 className="cz-step-title">Place your order</h2>
                      <p className="cz-step-sub">Add contact details and submit</p>
                    </div>
                  </div>

                  <div className="cz-contact-grid">
                    <div>
                      <p className="cz-label">Name</p>
                      <input type="text" value={contactName} onChange={(e) => setContactName(e.target.value)} placeholder="Your name" className="cz-input" />
                    </div>
                    <div>
                      <p className="cz-label">Phone</p>
                      <input type="tel" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} placeholder="+91 99999 99999" className="cz-input" />
                    </div>
                  </div>
                  <p className="cz-label" style={{ marginTop: 16 }}>Delivery Deadline <span style={{ fontWeight: 400, color: "#9CA3AF" }}>(optional)</span></p>
                  <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} min={new Date().toISOString().split("T")[0]} className="cz-input" />

                  {submitError && <p style={{ fontSize: 13, color: "#DC2626", marginTop: 16, fontFamily: "var(--font-poppins), sans-serif" }}>{submitError}</p>}
                  {submittedRef && (
                    <p style={{ fontSize: 13, color: "#10B981", marginTop: 16, fontFamily: "var(--font-poppins), sans-serif", fontWeight: 600 }}>
                      Design saved! Reference {submittedRef.slice(0, 8).toUpperCase()}
                    </p>
                  )}

                  <div className="cz-order-btns">
                    <button onClick={() => void orderOnline()} disabled={submitting} className="cz-btn-primary">
                      <ShoppingBag size={16} /> {submitting ? "Saving..." : "Save & Get Quote"}
                    </button>
                    <button onClick={() => void orderViaWhatsApp()} disabled={submitting} className="cz-btn-whatsapp">
                      <MessageCircle size={16} /> Order via WhatsApp
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Navigation */}
            <div className="cz-nav">
              {step > 0 ? (
                <button onClick={() => setStep(step - 1)} className="cz-nav-back">
                  <ArrowLeft size={15} /> Back
                </button>
              ) : <div />}
              {step < 5 && (
                <button
                  onClick={() => canProceed(step) && setStep(step + 1)}
                  disabled={!canProceed(step)}
                  className="cz-nav-next"
                  style={{
                    backgroundColor: canProceed(step) ? "#E9987A" : "#E5E7EB",
                    color: canProceed(step) ? "#fff" : "#9CA3AF",
                    cursor: canProceed(step) ? "pointer" : "not-allowed",
                  }}
                >
                  Next <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>

          {/* ═══════════════════════════════════════════════════
              RIGHT PANEL — LIVE PREVIEW
              ═══════════════════════════════════════════════════ */}
          <div className="cz-right">
            {/* View toggles */}
            <div className="cz-view-toggles">
              {(["Front", "Back", "360"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setPreviewView(v)}
                  className={`cz-view-btn ${previewView === v ? "cz-view-btn-active" : ""}`}
                >
                  {v === "360" ? <><RotateCcw size={13} /> 360°</> : v}
                </button>
              ))}
            </div>

            {/* ── Garment mockup with overlays ── */}
            <div className="cz-mockup-container">
              {/* Color overlay layer */}
              <div
                className="cz-mockup-color-layer"
                style={{ backgroundColor: activeColor?.hex || "#F8F8F8" }}
              />

              {/* Garment image (multiply blend to take color) */}
              <div className="cz-mockup-garment" style={{ transform: isBackView ? "scaleX(-1)" : "none" }}>
                <Image
                  src={garmentImg}
                  alt={garment?.label || "T-Shirt"}
                  fill
                  style={{ objectFit: "contain" }}
                  priority
                />
              </div>

              {/* Design/Text overlay zone */}
              {(uploadedPreview || textOnShirt) && activePlacement && !isBackView && activePlacement.id !== "back" && (
                <div
                  className="cz-mockup-overlay"
                  style={{
                    top: activePlacement.pos.top,
                    left: activePlacement.pos.left,
                    width: activePlacement.pos.w,
                    height: activePlacement.pos.h,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  {uploadedPreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={uploadedPreview}
                      alt="Design"
                      className="cz-mockup-design-img"
                    />
                  )}
                  {textOnShirt && !uploadedPreview && (
                    <span
                      className="cz-mockup-text"
                      style={{
                        fontFamily: textFont,
                        color: activeColor?.name === "White" || activeColor?.name === "Peach" ? "#1F2937" : "#FFFFFF",
                      }}
                    >
                      {textOnShirt}
                    </span>
                  )}
                  {textOnShirt && uploadedPreview && (
                    <span
                      className="cz-mockup-text-below"
                      style={{
                        fontFamily: textFont,
                        color: activeColor?.name === "White" || activeColor?.name === "Peach" ? "#1F2937" : "#FFFFFF",
                      }}
                    >
                      {textOnShirt}
                    </span>
                  )}
                </div>
              )}

              {/* Back view overlay */}
              {(uploadedPreview || textOnShirt) && activePlacement && (isBackView || activePlacement.id === "back") && (
                <div
                  className="cz-mockup-overlay"
                  style={{
                    top: "40%",
                    left: "50%",
                    width: 140,
                    height: 140,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  {uploadedPreview && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={uploadedPreview}
                      alt="Design"
                      className="cz-mockup-design-img"
                    />
                  )}
                  {textOnShirt && (
                    <span
                      className={uploadedPreview ? "cz-mockup-text-below" : "cz-mockup-text"}
                      style={{
                        fontFamily: textFont,
                        color: activeColor?.name === "White" || activeColor?.name === "Peach" ? "#1F2937" : "#FFFFFF",
                      }}
                    >
                      {textOnShirt}
                    </span>
                  )}
                </div>
              )}

              {/* Placement indicator (dotted outline) when on Design step */}
              {step === 2 && activePlacement && (
                <div
                  className="cz-mockup-placement-indicator"
                  style={{
                    top: isBackView || activePlacement.id === "back" ? "40%" : activePlacement.pos.top,
                    left: isBackView || activePlacement.id === "back" ? "50%" : activePlacement.pos.left,
                    width: isBackView || activePlacement.id === "back" ? 140 : activePlacement.pos.w,
                    height: isBackView || activePlacement.id === "back" ? 140 : activePlacement.pos.h,
                    transform: "translate(-50%, -50%)",
                  }}
                />
              )}
            </div>

            {/* Product info */}
            <div className="cz-preview-info">
              <h3 className="cz-preview-name">Custom {garment?.label || "Oversized Tee"}</h3>
              <div className="cz-preview-meta">
                <span
                  className="cz-preview-color-dot"
                  style={{
                    backgroundColor: activeColor?.hex,
                    border: activeColor?.name === "White" ? "1px solid #D1D5DB" : "none",
                  }}
                />
                <span>{activeColor?.name}</span>
                <span style={{ color: "#D1D5DB" }}>|</span>
                <span>{garment?.gsm || "180 GSM combed"}</span>
              </div>
              <p className="cz-preview-price">₹{estimatedTotal.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* ═══════════════════════════════════════════════════════
          STYLES
          ═══════════════════════════════════════════════════════ */}
      <style jsx global>{`
        /* ── Layout ── */
        .cz-layout { display: flex; min-height: calc(100vh - 72px); max-width: 1400px; margin: 0 auto; }
        .cz-left { flex: 1; padding: 40px 48px; background: #FFFFFF; display: flex; flex-direction: column; overflow-y: auto; }
        .cz-right { width: 440px; flex-shrink: 0; background: #FFF1EB; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 40px 32px; position: sticky; top: 72px; height: calc(100vh - 72px); }

        /* ── Title ── */
        .cz-title { font-family: var(--font-playfair), 'Playfair Display', serif; font-size: 38px; font-weight: 700; color: #1F2937; line-height: 1.15; margin: 0; }
        .cz-title-script { font-family: var(--font-playfair), 'Playfair Display', serif; font-style: italic; color: #E9987A; }

        /* ── Tabs ── */
        .cz-tabs { display: flex; gap: 4px; border-bottom: 1.5px solid #F3F4F6; margin-bottom: 32px; overflow-x: auto; }
        .cz-tab { padding: 10px 16px; font-size: 12.5px; font-weight: 500; font-family: var(--font-poppins), sans-serif; color: #9CA3AF; background: none; border: none; border-bottom: 2px solid transparent; transition: all 0.25s ease; white-space: nowrap; display: flex; align-items: center; }
        .cz-tab-active { color: #1F2937; font-weight: 600; border-bottom-color: #E9987A; }
        .cz-tab-done { color: #E9987A; }

        /* ── Step header ── */
        .cz-step-header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 24px; }
        .cz-step-icon { font-size: 22px; margin-top: 2px; }
        .cz-step-title { font-family: var(--font-poppins), sans-serif; font-size: 18px; font-weight: 700; color: #1F2937; margin: 0 0 2px; }
        .cz-step-sub { font-family: var(--font-poppins), sans-serif; font-size: 12.5px; color: #9CA3AF; margin: 0; }

        /* ── Style cards ── */
        .cz-style-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; }
        .cz-style-card { padding: 20px 12px 16px; border-radius: 16px; border: 1.5px solid #F3F4F6; background: #fff; cursor: pointer; text-align: center; transition: all 0.25s ease; }
        .cz-style-card:hover { border-color: rgba(233,152,122,0.4); box-shadow: 0 4px 16px rgba(233,152,122,0.08); }
        .cz-style-card-active { border-color: #E9987A !important; background: rgba(233,152,122,0.03); box-shadow: 0 4px 20px rgba(233,152,122,0.12); }
        .cz-style-img-wrap { width: 72px; height: 72px; margin: 0 auto 10px; display: flex; align-items: center; justify-content: center; }
        .cz-style-name { font-family: var(--font-poppins), sans-serif; font-size: 12.5px; font-weight: 600; color: #1F2937; margin: 0 0 2px; }
        .cz-style-gsm { font-family: var(--font-poppins), sans-serif; font-size: 10px; color: #9CA3AF; margin: 0 0 6px; }
        .cz-style-price { font-family: var(--font-poppins), sans-serif; font-size: 14px; font-weight: 700; color: #E9987A; margin: 0; }

        /* ── Labels ── */
        .cz-label { font-family: var(--font-poppins), sans-serif; font-size: 13px; font-weight: 600; color: #1F2937; margin: 0 0 10px; }

        /* ── Color dots ── */
        .cz-color-dot { width: 36px; height: 36px; border-radius: 10px; cursor: pointer; transition: all 0.25s ease; display: flex; align-items: center; justify-content: center; }

        /* ── Size buttons ── */
        .cz-size-btn { width: 44px; height: 44px; border-radius: 12px; border: 1.5px solid #F3F4F6; background: transparent; font-size: 13px; font-weight: 500; color: #4B5563; font-family: var(--font-poppins), sans-serif; cursor: pointer; transition: all 0.25s ease; }
        .cz-size-btn-active { border-color: #E9987A; background: rgba(233,152,122,0.06); color: #E9987A; font-weight: 700; }
        .cz-qty-control { display: flex; align-items: center; border-radius: 8px; border: 1px solid #F3F4F6; overflow: hidden; }
        .cz-qty-btn { width: 28px; height: 28px; border: none; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #6B7280; font-size: 14px; }
        .cz-qty-num { font-size: 12px; font-weight: 600; color: #1F2937; width: 20px; text-align: center; font-family: var(--font-poppins), sans-serif; }

        /* ── Print cards ── */
        .cz-print-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .cz-print-card { padding: 14px 16px; border-radius: 14px; border: 1.5px solid #F3F4F6; background: #fff; cursor: pointer; text-align: left; transition: all 0.25s ease; }
        .cz-print-card:hover { border-color: rgba(233,152,122,0.4); }
        .cz-print-card-active { border-color: #E9987A !important; background: rgba(233,152,122,0.03); }
        .cz-print-name { font-family: var(--font-poppins), sans-serif; font-size: 13px; font-weight: 600; color: #1F2937; display: block; }
        .cz-print-desc { font-family: var(--font-poppins), sans-serif; font-size: 11px; color: #9CA3AF; }

        /* ── Placement pills ── */
        .cz-placement-btn { padding: 8px 18px; border-radius: 50px; border: 1.5px solid #F3F4F6; background: transparent; font-size: 12px; font-weight: 500; color: #4B5563; font-family: var(--font-poppins), sans-serif; cursor: pointer; transition: all 0.25s ease; }
        .cz-placement-btn:hover { border-color: rgba(233,152,122,0.4); }
        .cz-placement-btn-active { border-color: #E9987A; background: rgba(233,152,122,0.08); color: #E9987A; font-weight: 600; }

        /* ── Upload zone ── */
        .cz-upload-zone { padding: 24px 20px; border-radius: 14px; border: 2px dashed rgba(233,152,122,0.3); background: rgba(255,245,235,0.2); text-align: center; transition: all 0.25s ease; }
        .cz-upload-zone:hover { border-color: rgba(233,152,122,0.5); background: rgba(255,245,235,0.4); }

        /* ── Inputs ── */
        .cz-input { width: 100%; padding: 12px 16px; border-radius: 12px; border: 1.5px solid #F3F4F6; background: #FAFAFA; font-size: 13px; color: #1F2937; font-family: var(--font-poppins), sans-serif; outline: none; transition: border-color 0.25s; box-sizing: border-box; }
        .cz-input:focus { border-color: #E9987A; }
        .cz-textarea { width: 100%; padding: 12px 16px; border-radius: 12px; border: 1.5px solid #F3F4F6; background: #FAFAFA; font-size: 13px; color: #1F2937; font-family: var(--font-poppins), sans-serif; outline: none; resize: vertical; transition: border-color 0.25s; box-sizing: border-box; }
        .cz-textarea:focus { border-color: #E9987A; }
        .cz-contact-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }

        /* ── Preview summary ── */
        .cz-preview-summary { border: 1.5px solid #F3F4F6; border-radius: 16px; overflow: hidden; }
        .cz-summary-row { display: flex; justify-content: space-between; padding: 12px 20px; font-family: var(--font-poppins), sans-serif; font-size: 13px; border-bottom: 1px solid #F9FAFB; }
        .cz-summary-row span:first-child { color: #6B7280; }
        .cz-summary-row span:last-child { color: #1F2937; font-weight: 500; }
        .cz-summary-total { background: #FFF8F3; border-bottom: none; }
        .cz-summary-total span:last-child { font-size: 16px; font-weight: 700; color: #E9987A; }

        /* ── Order buttons ── */
        .cz-order-btns { display: flex; gap: 10px; margin-top: 24px; }
        .cz-btn-primary { display: flex; align-items: center; gap: 8px; padding: 14px 28px; background: #E9987A; color: #fff; font-size: 14px; font-weight: 700; border-radius: 14px; border: none; cursor: pointer; font-family: var(--font-poppins), sans-serif; box-shadow: 0 8px 28px rgba(233,152,122,0.35); transition: all 0.3s ease; }
        .cz-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 36px rgba(233,152,122,0.4); }
        .cz-btn-whatsapp { display: flex; align-items: center; gap: 8px; padding: 14px 24px; background: #25D366; color: #fff; font-size: 14px; font-weight: 700; border-radius: 14px; border: none; cursor: pointer; font-family: var(--font-poppins), sans-serif; box-shadow: 0 8px 28px rgba(37,211,102,0.3); transition: all 0.3s ease; }
        .cz-btn-whatsapp:hover { transform: translateY(-2px); box-shadow: 0 12px 36px rgba(37,211,102,0.4); }

        /* ── Navigation ── */
        .cz-nav { display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 24px; }
        .cz-nav-back { display: flex; align-items: center; gap: 6px; padding: 12px 22px; border-radius: 14px; border: 1.5px solid #F3F4F6; background: #fff; font-size: 13px; font-weight: 600; color: #4B5563; font-family: var(--font-poppins), sans-serif; cursor: pointer; transition: all 0.25s ease; }
        .cz-nav-back:hover { border-color: rgba(233,152,122,0.4); }
        .cz-nav-next { display: flex; align-items: center; gap: 6px; padding: 12px 28px; border-radius: 14px; border: none; font-size: 13px; font-weight: 600; font-family: var(--font-poppins), sans-serif; box-shadow: 0 6px 24px rgba(233,152,122,0.3); transition: all 0.3s ease; }
        .cz-nav-next:hover:not(:disabled) { transform: translateY(-2px); }

        /* ── Right panel ── */
        .cz-view-toggles { display: flex; gap: 6px; margin-bottom: 20px; }
        .cz-view-btn { padding: 7px 16px; border-radius: 50px; border: 1.5px solid rgba(233,152,122,0.2); background: rgba(255,255,255,0.6); font-size: 12px; font-weight: 500; color: #6B7280; font-family: var(--font-poppins), sans-serif; cursor: pointer; transition: all 0.25s ease; display: flex; align-items: center; gap: 4px; }
        .cz-view-btn-active { background: #fff; border-color: #E9987A; color: #E9987A; font-weight: 600; box-shadow: 0 2px 8px rgba(233,152,122,0.15); }

        /* ── Mockup container ── */
        .cz-mockup-container {
          position: relative;
          width: 320px;
          height: 340px;
          margin-bottom: 24px;
          flex-shrink: 0;
        }

        /* Color layer sits behind the garment */
        .cz-mockup-color-layer {
          position: absolute;
          inset: 0;
          border-radius: 24px;
          z-index: 0;
          opacity: 0;
        }

        /* Garment image with multiply blend */
        .cz-mockup-garment {
          position: absolute;
          inset: 0;
          z-index: 1;
          mix-blend-mode: multiply;
          transition: transform 0.4s ease;
        }

        /* Overlay wrapper for design/text */
        .cz-mockup-overlay {
          position: absolute;
          z-index: 2;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          transition: all 0.3s ease;
        }

        .cz-mockup-design-img {
          max-width: 100%;
          max-height: 80%;
          object-fit: contain;
          opacity: 0.88;
          filter: drop-shadow(0 2px 6px rgba(0,0,0,0.15));
        }

        .cz-mockup-text {
          font-size: 16px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          text-align: center;
          text-shadow: 0 1px 4px rgba(0,0,0,0.2);
          line-height: 1.2;
          word-break: break-word;
          max-width: 100%;
        }

        .cz-mockup-text-below {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          text-align: center;
          text-shadow: 0 1px 3px rgba(0,0,0,0.2);
          margin-top: 4px;
        }

        /* Placement indicator (dashed outline) */
        .cz-mockup-placement-indicator {
          position: absolute;
          z-index: 3;
          border: 2px dashed rgba(233,152,122,0.6);
          border-radius: 8px;
          pointer-events: none;
          animation: cz-pulse 2s ease-in-out infinite;
        }
        @keyframes cz-pulse {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }

        .cz-preview-info { text-align: center; }
        .cz-preview-name { font-family: var(--font-poppins), sans-serif; font-size: 16px; font-weight: 700; color: #1F2937; margin: 0 0 6px; }
        .cz-preview-meta { display: flex; align-items: center; justify-content: center; gap: 8px; font-family: var(--font-poppins), sans-serif; font-size: 12px; color: #6B7280; margin-bottom: 8px; }
        .cz-preview-color-dot { width: 14px; height: 14px; border-radius: 50%; display: inline-block; }
        .cz-preview-price { font-family: var(--font-poppins), sans-serif; font-size: 22px; font-weight: 800; color: #E9987A; margin: 0; }
        .cz-content { flex: 1; }

        /* ── Responsive ── */
        @media (max-width: 1024px) {
          .cz-layout { flex-direction: column; }
          .cz-right { width: 100%; position: relative; top: 0; height: auto; padding: 32px 24px; order: -1; }
          .cz-mockup-container { width: 260px; height: 280px; }
          .cz-left { padding: 28px 24px; }
        }
        @media (max-width: 640px) {
          .cz-style-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .cz-print-grid { grid-template-columns: 1fr !important; }
          .cz-contact-grid { grid-template-columns: 1fr !important; }
          .cz-order-btns { flex-direction: column; }
          .cz-title { font-size: 28px !important; }
          .cz-tabs { gap: 0; }
          .cz-tab { padding: 8px 10px; font-size: 11px; }
          .cz-mockup-container { width: 220px; height: 240px; }
        }
        @media (max-width: 480px) {
          .cz-left { padding: 20px 16px; }
          .cz-style-grid { gap: 10px !important; }
          .cz-mockup-container { width: 200px; height: 220px; }
        }
      `}</style>
    </>
  );
}
