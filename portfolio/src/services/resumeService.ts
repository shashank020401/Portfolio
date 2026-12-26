import { supabase } from "../lib/supabase";

const BUCKET = "resumes";
const FILE_PATH = "resume.pdf";

export const MAX_RESUME_SIZE = 5 * 1024 * 1024;

export function getResumeUrl() {
  const { data } = supabase.storage
    .from(BUCKET)
    .getPublicUrl(FILE_PATH);

  return data.publicUrl;
}

export async function uploadResume(file: File) {
  if (file.type !== "application/pdf") {
    throw new Error("Please upload a valid PDF file.");
  }

  if (file.size > MAX_RESUME_SIZE) {
    throw new Error("Resume must be smaller than 5 MB.");
  }

  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(FILE_PATH, file, {
      upsert: true,
      contentType: "application/pdf",
      cacheControl: "0",
    });

  if (error) {
    throw new Error(error.message);
  }

  return getResumeUrl();
}

export async function downloadResume() {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .download(FILE_PATH);

  if (error) {
    throw new Error(error.message);
  }

  const url = URL.createObjectURL(data);

  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = "Shashank_Resume.pdf";

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}