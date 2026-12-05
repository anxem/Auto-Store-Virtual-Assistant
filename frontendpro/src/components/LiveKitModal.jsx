import { useState, useCallback, useEffect } from "react";
import { LiveKitRoom, RoomAudioRenderer } from "@livekit/components-react";
import "@livekit/components-styles";
import SimpleVoiceAssistant from "./SimpleVoiceAssistant";

const LiveKitModal = ({ setShowSupport, initialContext = "" }) => {
  const [isSubmittingName, setIsSubmittingName] = useState(true);
  const [name, setName] = useState("");
  const [token, setToken] = useState(null);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowSupport(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setShowSupport]);

  const getToken = useCallback(async (userName) => {
    try {
      console.log("run");
      const response = await fetch(
        `/api/getToken?name=${encodeURIComponent(userName)}`
      );
      const tokenText = await response.text();
      setToken(tokenText);
      setIsSubmittingName(false);
    } catch (error) {
      console.error(error);
    }
  }, []);

  const handleNameSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      getToken(name.trim());
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Live Parts Counter Support"
    >
      <div className="modal-content">
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Close support modal"
          onClick={() => setShowSupport(false)}
        >
          <span className="material-symbols-outlined" aria-hidden="true">
            close
          </span>
        </button>

        <div className="support-room">
          {isSubmittingName ? (
            <div className="name-form-wrap">
              <form onSubmit={handleNameSubmit} className="name-form">
                <span className="name-form-badge">ASE Counter · Voice</span>
                <h2>Connect with Parts Counter</h2>
                <p>
                  Enter your name to start a voice session and verify your VIN or part fitment.
                  {initialContext ? ` Selected: ${initialContext}` : ""}
                </p>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  autoFocus
                  required
                />
                <div className="name-form-actions">
                  <button type="submit" className="name-submit-btn">
                    Connect
                  </button>
                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => setShowSupport(false)}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          ) : token ? (
            <LiveKitRoom
              serverUrl={import.meta.env.VITE_LIVEKIT_URL}
              token={token}
              connect={true}
              video={false}
              audio={true}
              onDisconnected={() => {
                setShowSupport(false);
                setIsSubmittingName(true);
              }}
            >
              <RoomAudioRenderer />
              <SimpleVoiceAssistant />
            </LiveKitRoom>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default LiveKitModal;