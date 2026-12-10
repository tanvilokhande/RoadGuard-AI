
import { useState } from "react";
import "./AITest.css";

function AITest() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const testDetection = async () => {
    if (!image) {
      alert("Please select a road image first.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("image", image);

      const response = await fetch(
        "http://localhost:5000/api/ai/detect",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();
      setResult({ status: response.status, data });
    } catch (error) {
      setResult({
        status: "Network Error",
        data: { message: "Could not connect to backend." },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-page">
      <div className="ai-heading">
        <div>
          <span className="ai-eyebrow">ROADGUARD AI / INTELLIGENCE</span>
          <h1>AI Detection Center</h1>
          <p>Analyze road images to identify potholes and road hazards.</p>
        </div>
        <div className="ai-status">
          <span className="ai-status-dot"></span>
          Image Analysis
        </div>
      </div>

      <div className="ai-info-grid">
        <div className="ai-info-card">
          <div className="ai-icon blue">⌕</div>
          <div>
            <span>Detection System</span>
            <h3>Roboflow AI</h3>
          </div>
        </div>

        <div className="ai-info-card">
          <div className="ai-icon purple">◎</div>
          <div>
            <span>Analysis Type</span>
            <h3>Image Detection</h3>
          </div>
        </div>

        <div className="ai-info-card">
          <div className="ai-icon green">✓</div>
          <div>
            <span>Upload Limit</span>
            <h3>10 MB</h3>
          </div>
        </div>
      </div>

      <div className="ai-main-card">
        <div className="ai-card-heading">
          <div>
            <h2>Road Image Analysis</h2>
            <p>Upload a road image to start AI-powered detection.</p>
          </div>
          <span className="ai-step">STEP 01</span>
        </div>

        <label className="ai-upload-box">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              setImage(e.target.files[0] || null);
              setResult(null);
            }}
          />
          <div className="ai-upload-icon">↑</div>
          <h3>{image ? image.name : "Upload Road Image"}</h3>
          <p>
            {image
              ? "Image selected successfully"
              : "Click here to browse and select an image"}
          </p>
          <span>JPG, PNG or JPEG · Maximum 10 MB</span>
        </label>

        {image && (
          <div className="ai-preview">
            <h3>Image Preview</h3>
            <img
              src={URL.createObjectURL(image)}
              alt="Selected road"
            />
          </div>
        )}

        <button
          className="ai-detect-button"
          onClick={testDetection}
          disabled={loading || !image}
        >
          {loading ? "Analyzing Image..." : "Start AI Detection  →"}
        </button>
      </div>

      {result && (
        <div className="ai-main-card ai-result-card">
          <div className="ai-card-heading">
            <div>
              <h2>Detection Results</h2>
              <p>Response received from the AI detection service.</p>
            </div>
            <span className="ai-step">RESULT</span>
          </div>

          <div className="ai-result-status">
            <span>Status</span>
            <strong>{result.status}</strong>
          </div>

          {result.data.predictions && (
            <div className="ai-prediction-count">
              {result.data.predictions.length} prediction(s) detected
            </div>
          )}

          <pre className="ai-result-output">
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default AITest;
