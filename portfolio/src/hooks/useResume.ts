import { useState } from "react";

import {
  getResumeUrl,
  uploadResume,
  downloadResume,
} from "../services/resumeService";

export default function useResume() {
  const [resumeUrl, setResumeUrl] =
    useState(getResumeUrl);

  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  async function updateResume(file: File) {
    setUploading(true);
    setError("");
    setSuccess("");

    try {
      const url = await uploadResume(file);

      setResumeUrl(`${url}?v=${Date.now()}`);

      setSuccess("Resume updated successfully!");

      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to upload resume.",
      );

      return false;
    } finally {
      setUploading(false);
    }
  }

  async function download() {
    setError("");

    try {
      await downloadResume();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to download resume.",
      );
    }
  }

  return {
    resumeUrl,
    uploading,
    error,
    success,
    updateResume,
    download,
  };
}