import GuidePrint from "../../components/GuidePrint";
import { Printer } from "lucide-react";

const GuideModal = ({ show, onClose, title, printSections, printExtraContent, scrollClass, children }) => {
  if (!show) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-large"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "1100px",
          display: "flex",
          height: "auto",
          maxHeight: "80vh",
        }}
      >
        <div
          style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}
        >
          <header className="modal-header-simple">
            <div style={{ width: "100%", padding: "10px 20px 0 20px" }}>
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "32px",
                    height: "32px",
                    border: "2px solid #1e293b",
                    borderRadius: "50%",
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "#1e293b",
                    lineHeight: 1,
                    flexShrink: 0,
                  }}
                >
                  ?
                </span>
                <h2
                  style={{
                    margin: 0,
                    fontSize: "18px",
                    fontWeight: "700",
                    color: "#3b82f6",
                    fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
                  }}
                >
                  {title}
                </h2>
                <span
                  onClick={onClose}
                  style={{
                    position: "absolute",
                    right: 0,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "32px",
                    height: "32px",
                    border: "2px solid #1e293b",
                    borderRadius: "50%",
                    fontSize: "14px",
                    fontWeight: 700,
                    color: "#1e293b",
                    lineHeight: 1,
                    flexShrink: 0,
                    cursor: "pointer",
                  }}
                >
                  ✕
                </span>
              </div>
            </div>
          </header>
          <div
            style={{
              flex: 1,
              overflowY: "auto",
              padding: "0 20px 20px 20px",
              fontFamily: "'Aptos', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              fontSize: "12px",
              scrollbarWidth: "none",
              msOverflowStyle: "none",
            }}
          >
            <style>{`.${scrollClass}::-webkit-scrollbar { display: none; }`}</style>
            <div className={scrollClass}>
              {children}
            </div>
          </div>
        </div>

        {/* Right Sidebar - Report Builder */}
        <div
          style={{
            width: "280px",
            backgroundColor: "#112c4e",
            color: "#1e3a5f",
            padding: "0px",
            display: "flex",
            flexDirection: "column",
            alignItems: "stretch",
            justifyContent: "center",
            position: "relative",
            minHeight: "100%",
            overflow: "hidden",
          }}
        >
          <video
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 0,
            }}
            autoPlay
            loop
            muted
            playsInline
          >
            <source src="/background.mp4" type="video/mp4" />
          </video>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "rgba(17, 44, 78, 0.15)",
              zIndex: 1,
              pointerEvents: "none",
            }}
          ></div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              position: "relative",
              zIndex: 2,
            }}
          >
            <div
              style={{
                backgroundColor: "transparent",
                padding: "12px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                position: "relative",
                zIndex: 3,
              }}
            >
              <img
                src="/logo.png"
                alt="iPause Ads"
                style={{ height: "80px", width: "auto" }}
              />
            </div>
            <div
              style={{
                backgroundColor: "transparent",
                padding: "12px 20px",
                textAlign: "center",
                borderBottom: "3px solid #fbbf24",
                position: "relative",
                zIndex: 3,
              }}
            >
              <div
                style={{
                  fontSize: "16px",
                  fontWeight: "700",
                  color: "#ffffff",
                }}
              >
                Report Builder
              </div>
            </div>
            <div
              style={{
                padding: "24px 20px 16px 20px",
                backgroundColor: "transparent",
                display: "flex",
                flexDirection: "column",
                position: "relative",
                zIndex: 3,
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: "16px",
                }}
              >
                <input
                  type="number"
                  value={1}
                  readOnly
                  style={{
                    width: "60px",
                    padding: "12px",
                    textAlign: "center",
                    border: "2px solid #ffffff",
                    borderRadius: "4px",
                    backgroundColor: "rgba(17, 44, 78, 0.6)",
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#ffffff",
                    position: "relative",
                    zIndex: 3,
                  }}
                />
                <div
                  style={{
                    fontSize: "14px",
                    fontWeight: "600",
                    color: "#ffffff",
                    position: "relative",
                    zIndex: 3,
                  }}
                >
                  of
                </div>
                <input
                  type="number"
                  value={1}
                  readOnly
                  style={{
                    width: "60px",
                    padding: "12px",
                    textAlign: "center",
                    border: "2px solid #ffffff",
                    borderRadius: "4px",
                    backgroundColor: "rgba(17, 44, 78, 0.6)",
                    fontSize: "16px",
                    fontWeight: "600",
                    color: "#ffffff",
                    position: "relative",
                    zIndex: 3,
                  }}
                />
              </div>

              {/* Add to Report Button */}
              <button
                className="btn-add-to-queue-modal"
                onClick={() => { }}
                style={{ marginBottom: "16px", marginTop: "0px" }}
              >
                ADD TO REPORT
              </button>

              {/* Remove Button */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  marginBottom: "16px",
                  marginTop: "8px",
                }}
              >
                <button
                  onClick={onClose}
                  style={{
                    padding: "12px",
                    backgroundColor: "transparent",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: "600",
                    position: "relative",
                    zIndex: 3,
                  }}
                >
                  Remove
                </button>
              </div>

              {/* Next and Back Buttons */}
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  marginBottom: "16px",
                  justifyContent: "center",
                  position: "relative",
                  zIndex: 3,
                }}
              >
                <button
                  onClick={onClose}
                  style={{
                    padding: "12px",
                    backgroundColor: "transparent",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  Next{" "}
                  <span
                    style={{
                      backgroundColor: "#2d5a8c",
                      padding: "4px 12px",
                      borderRadius: "4px",
                      fontWeight: "900",
                      fontSize: "22px",
                    }}
                  >
                    →
                  </span>
                </button>
                <button
                  onClick={onClose}
                  style={{
                    padding: "12px",
                    backgroundColor: "transparent",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "14px",
                    fontWeight: "600",
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: "#2d5a8c",
                      padding: "4px 12px",
                      borderRadius: "4px",
                      fontWeight: "900",
                      fontSize: "22px",
                    }}
                  >
                    ←
                  </span>{" "}
                  Back
                </button>
              </div>

              {/* Print Button */}
              <GuidePrint
                title={title}
                sections={printSections}
                extraContent={printExtraContent}
              >
                <button
                  style={{
                    padding: "12px",
                    backgroundColor: "transparent",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    fontSize: "13px",
                    fontWeight: "600",
                    position: "relative",
                    zIndex: 3,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Printer size={28} />
                </button>
              </GuidePrint>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuideModal;
