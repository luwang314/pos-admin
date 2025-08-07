import React, { useState, useEffect } from "react";
import axios from "axios";
import { Button, Card, message, Upload, Spin, Modal, Alert } from "antd";
import { UploadOutlined, EyeOutlined, DeleteOutlined } from "@ant-design/icons";

const PrivacyPolicy = () => {
  const [policy, setPolicy] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [open, setOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState(null);

  // API base URL - adjust this to match your backend endpoint
  const API_BASE_URL = "http://localhost:3000/api"; // Change this to your actual backend URL

  // Fetch current privacy policy
  useEffect(() => {
    fetchPrivacyPolicy();
  }, []);

  const fetchPrivacyPolicy = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_BASE_URL}/privacy-policy`);
      setPolicy(response.data.policy);
      setError(null);
    } catch (error) {
      if (error.response?.status === 404) {
        setPolicy(null);
      } else {
        setError("Failed to fetch privacy policy");
        message.error("Failed to fetch privacy policy");
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle file upload
  const handleUpload = async (file) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
      setUploading(true);
      const response = await axios.post(
        `${API_BASE_URL}/privacy-policy`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      setPolicy(response.data.policy);
      message.success("Privacy policy uploaded successfully");
      setError(null);
    } catch (error) {
      setError("Failed to upload privacy policy");
      message.error("Failed to upload privacy policy");
    } finally {
      setUploading(false);
    }
    return false; // Prevent default upload behavior
  };

  // View PDF in modal
  const handlePreview = () => {
    if (policy?.pdfUrl) {
      setPreviewUrl(policy.pdfUrl);
      setOpen(true);
    }
  };

  // Download PDF
  const handleDownload = () => {
    if (policy?.pdfUrl) {
      const downloadUrl = policy.pdfUrl.includes("?")
        ? `${policy.pdfUrl}&dl=1`
        : `${policy.pdfUrl}?dl=1;`;
      window.open(downloadUrl, "_blank");
    }
  };

  // Delete policy
  const handleDelete = async () => {
    try {
      await axios.delete(`${API_BASE_URL}/privacy-policy`);
      setPolicy(null);
      message.success("Privacy policy deleted successfully");
      setError(null);
    } catch (error) {
      setError("Failed to delete privacy policy");
      message.error("Failed to delete privacy policy");
    }
  };

  // Upload props for Ant Design Upload component
  const uploadProps = {
    beforeUpload: handleUpload,
    accept: ".pdf",
    showUploadList: false,
    disabled: uploading,
  };

  return (
    <div className="privacy-policy-container" style={{ padding: "24px" }}>
      <Card
        title="Privacy Policy Management"
        variant="outlined"
        style={{ maxWidth: 800, margin: "0 auto" }}
      >
        {error && (
          <Alert
            message="Error"
            description={error}
            type="error"
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: "24px" }}>
            <Spin size="large" />
            <p>Loading privacy policy...</p>
          </div>
        ) : (
          <>
            <div className="policy-actions" style={{ marginBottom: 24 }}>
              <Upload {...uploadProps}>
                <Button
                  type="primary"
                  icon={<UploadOutlined />}
                  loading={uploading}
                >
                  {policy ? "Update Policy" : "Upload Policy"}
                </Button>
              </Upload>

              {policy && (
                <>
                  <Button
                    type="default"
                    icon={<EyeOutlined />}
                    onClick={handlePreview}
                    style={{ marginLeft: 8 }}
                  >
                    View Policy
                  </Button>
                  <Button
                    type="default"
                    onClick={handleDownload}
                    style={{ marginLeft: 8 }}
                  >
                    Download
                  </Button>
                  <Button
                    danger
                    icon={<DeleteOutlined />}
                    onClick={handleDelete}
                    style={{ marginLeft: 8 }}
                  >
                    Delete
                  </Button>
                </>
              )}
            </div>

            {policy ? (
              <div className="policy-info">
                <p>
                  <strong>Last Updated:</strong>{" "}
                  {new Date(policy.updatedAt).toLocaleString()}
                </p>
                <p>
                  <strong>PDF URL:</strong>{" "}
                  <a
                    href={policy.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {policy.pdfUrl}
                  </a>
                </p>
              </div>
            ) : (
              <p>No privacy policy uploaded yet.</p>
            )}
          </>
        )}
      </Card>

      <Modal
        title="Privacy Policy"
        open={open}
        footer={null}
        onCancel={() => setOpen(false)}
        width="80%"
        style={{ top: 20 }}
      >
        {previewUrl && (
          <iframe
            src={`${previewUrl}#toolbar=0`}
            style={{ width: "100%", height: "80vh", border: "none" }}
            title="Privacy Policy PDF Viewer"
          />
        )}
      </Modal>
    </div>
  );
};

export default PrivacyPolicy;
