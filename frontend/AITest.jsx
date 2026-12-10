
import { useState } from "react";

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

      setResult({
        status: response.status,
        data,
      });
    } catch (error) {
      setResult({
        status: "Network error",
        data: {
          message:
            "Could not connect to the backend. Check that it is running.",
        },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "30px", maxWidth: "700px" }}>
      <h1>RoadGuard AI Detection Test</h1>
      <p>Upload a road image to test pothole detection.</p>

      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          setImage(e.target.files[0]);
          setResult(null);
        }}
      />

      {image && (
        <div style={{ marginTop: "15px" }}>
          <img
            src={URL.createObjectURL(image)}
            alt="Selected road"
            style={{ width: "300px", borderRadius: "10px" }}
          />
        </div>
      )}

      <br />

      <button
        onClick={testDetection}
        disabled={loading}
        style={{
          padding: "12px 20px",
          background: "#16a34a",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
      >
        {loading ? "Analyzing..." : "Test AI Detection"}
      </button>

      {result && (
        <div style={{ marginTop: "25px" }}>
          <h3>Response Status: {result.status}</h3>
          <pre
            style={{
              background: "#f1f5f9",
              padding: "15px",
              borderRadius: "8px",
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
            }}
          >
            {JSON.stringify(result.data, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}

export default AITest;
