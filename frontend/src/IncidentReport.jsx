
import { useState } from "react";
import {
  ImagePlus,
  User,
  MapPin,
  Calendar,
  Clock,
  RotateCcw,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import "./IncidentReport.css";

function IncidentReport() {
  const [formData, setFormData] = useState({
    reporterName: "",
    incidentType: "",
    location: "",
    date: "",
    time: "",
    description: "",
  });

  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/png", "image/jpeg"];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a PNG, JPG or JPEG image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImage(null);
    setImagePreview("");

    const fileInput = document.getElementById("incidentImage");
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleReset = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setFormData({
      reporterName: "",
      incidentType: "",
      location: "",
      date: "",
      time: "",
      description: "",
    });

    setImage(null);
    setImagePreview("");

    const fileInput = document.getElementById("incidentImage");
    if (fileInput) {
      fileInput.value = "";
    }
  };

  // Submit incident to MongoDB through backend API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.reporterName.trim() ||
      !formData.incidentType ||
      !formData.location.trim() ||
      !formData.date ||
      !formData.time ||
      !formData.description.trim()
    ) {
      alert("Please fill in all required fields.");
      return;
    }

    try {
      setIsSubmitting(true);

      const data = new FormData();

      data.append("reporterName", formData.reporterName.trim());
      data.append("incidentType", formData.incidentType);
      data.append("location", formData.location.trim());
      data.append("date", formData.date);
      data.append("time", formData.time);
      data.append("description", formData.description.trim());

      if (image) {
        data.append("image", image);
      }

      const response = await fetch(
        "http://localhost:5000/api/incidents",
        {
          method: "POST",
          body: data,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to submit incident report."
        );
      }

      alert(
        result.message || "Incident report submitted successfully!"
      );

      handleReset();

    } catch (error) {
      console.error("Incident submission error:", error);

      alert(
        error.message ||
        "Unable to submit report. Please check your backend connection."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="rg-report-page">

      {/* Page Header */}
      <div className="rg-report-header">
        <div className="rg-breadcrumb">
          <span>Dashboard</span>
          <span className="rg-breadcrumb-arrow">/</span>
          <strong>Report Incident</strong>
        </div>

        <h1>Report an Incident</h1>
        <p>
          Help make roads safer by reporting accidents and hazards.
        </p>

        <div className="rg-safety-label">
          <ShieldCheck size={16} />
          Road Safety Reporting
        </div>
      </div>

      {/* Main Form Card */}
      <div className="rg-report-card">

        <div className="rg-card-header">
          <div>
            <h2>Incident Report Form</h2>
            <p>
              Complete the information below to submit a report.
            </p>
          </div>

          <span className="rg-required-note">
            * Required fields
          </span>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Section 01 */}
          <section className="rg-form-section">
            <div className="rg-section-heading">
              <span className="rg-section-number">01</span>
              <div>
                <h3>Reporter Information</h3>
                <p>Enter the details of the person reporting.</p>
              </div>
            </div>

            <div className="rg-field">
              <label htmlFor="reporterName">
                Reporter Name <span>*</span>
              </label>

              <div className="rg-input-wrapper">
                <User size={18} />
                <input
                  id="reporterName"
                  type="text"
                  name="reporterName"
                  placeholder="Enter your full name"
                  value={formData.reporterName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>

          {/* Section 02 */}
          <section className="rg-form-section">
            <div className="rg-section-heading">
              <span className="rg-section-number">02</span>
              <div>
                <h3>Incident Details</h3>
                <p>
                  Provide the location and timing of the incident.
                </p>
              </div>
            </div>

            <div className="rg-field-grid">

              <div className="rg-field rg-full-width">
                <label htmlFor="incidentType">
                  Incident Type <span>*</span>
                </label>

                <select
                  id="incidentType"
                  name="incidentType"
                  value={formData.incidentType}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select incident type</option>
                  <option value="Road Accident">Road Accident</option>
                  <option value="Pothole">Pothole</option>
                  <option value="Traffic Problem">Traffic Problem</option>
                  <option value="Road Damage">Road Damage</option>
                  <option value="Other Road Hazard">
                    Other Road Hazard
                  </option>
                </select>
              </div>

              <div className="rg-field rg-full-width">
                <label htmlFor="location">
                  Incident Location <span>*</span>
                </label>

                <div className="rg-input-wrapper">
                  <MapPin size={18} />
                  <input
                    id="location"
                    type="text"
                    name="location"
                    placeholder="Enter incident location"
                    value={formData.location}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="rg-field">
                <label htmlFor="date">
                  Incident Date <span>*</span>
                </label>

                <div className="rg-input-wrapper">
                  <Calendar size={18} />
                  <input
                    id="date"
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="rg-field">
                <label htmlFor="time">
                  Incident Time <span>*</span>
                </label>

                <div className="rg-input-wrapper">
                  <Clock size={18} />
                  <input
                    id="time"
                    type="time"
                    name="time"
                    value={formData.time}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Section 03 */}
          <section className="rg-form-section">
            <div className="rg-section-heading">
              <span className="rg-section-number">03</span>
              <div>
                <h3>Incident Description</h3>
                <p>
                  Describe the incident and any important details.
                </p>
              </div>
            </div>

            <div className="rg-field">
              <label htmlFor="description">
                Detailed Description <span>*</span>
              </label>

              <textarea
                id="description"
                name="description"
                placeholder="Describe what happened..."
                value={formData.description}
                onChange={handleChange}
                rows="5"
                required
              />
            </div>
          </section>

          {/* Section 04 */}
          <section className="rg-form-section">
            <div className="rg-section-heading">
              <span className="rg-section-number">04</span>
              <div>
                <h3>Upload Incident Image</h3>
                <p>Attach an image as supporting evidence.</p>
              </div>
            </div>

            <label className="rg-upload-box" htmlFor="incidentImage">
              <input
                id="incidentImage"
                type="file"
                accept="image/png,image/jpeg"
                onChange={handleImage}
              />

              {imagePreview ? (
                <div className="rg-image-preview">
                  <img
                    src={imagePreview}
                    alt="Incident preview"
                  />

                  <span>{image?.name}</span>

                  <button
                    type="button"
                    className="rg-remove-image"
                    onClick={(e) => {
                      e.preventDefault();
                      removeImage();
                    }}
                    aria-label="Remove image"
                  >
                    <X size={17} />
                  </button>
                </div>
              ) : (
                <>
                  <div className="rg-upload-icon">
                    <ImagePlus size={30} />
                  </div>

                  <h4>Click to upload or choose an image</h4>
                  <p>PNG, JPG or JPEG · Maximum 5 MB</p>
                </>
              )}
            </label>
          </section>

          {/* Form Footer */}
          <div className="rg-form-footer">
            <p>
              <ShieldCheck size={17} />
              Your report helps improve road safety.
            </p>

            <div className="rg-form-buttons">
              <button
                type="button"
                className="rg-reset-button"
                onClick={handleReset}
                disabled={isSubmitting}
              >
                <RotateCcw size={17} />
                Reset Form
              </button>

              <button
                type="submit"
                className="rg-submit-button"
                disabled={isSubmitting}
              >
                <Send size={17} />
                {isSubmitting
                  ? "Submitting..."
                  : "Submit Incident Report"}
              </button>
            </div>
          </div>

        </form>
      </div>
    </div>
  );
}

export default IncidentReport;
