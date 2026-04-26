// Image upload utilities
// Supports Cloudinary (production) and local filesystem (development)

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export type UploadResult = {
  url: string;
  heroUrl: string;    // 1200×630 for OG
  cardUrl: string;    // 400×300 for cards
  thumbUrl: string;   // 200×200 for thumbnails
};

export function validateImage(file: File): string | null {
  if (!ALLOWED_TYPES.includes(file.type)) {
    return "Formato non supportato. Usa JPEG, PNG o WebP.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return "File troppo grande. Massimo 5MB.";
  }
  return null;
}

export async function uploadImage(file: File): Promise<UploadResult> {
  const cloudinaryUrl = process.env.CLOUDINARY_URL;
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

  if (cloudinaryUrl && cloudName) {
    return uploadToCloudinary(file, cloudName);
  }

  // Fallback: store as base64 data URL for development
  return uploadLocalFallback(file);
}

async function uploadToCloudinary(file: File, cloudName: string): Promise<UploadResult> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", process.env.CLOUDINARY_UPLOAD_PRESET || "piazzaviva");

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData },
  );

  if (!response.ok) {
    throw new Error("Upload a Cloudinary fallito.");
  }

  const data = (await response.json()) as { secure_url: string; public_id: string };
  const baseUrl = data.secure_url.replace("/upload/", "/upload/");

  return {
    url: data.secure_url,
    heroUrl: data.secure_url.replace("/upload/", "/upload/c_fill,w_1200,h_630,q_auto,f_auto/"),
    cardUrl: data.secure_url.replace("/upload/", "/upload/c_fill,w_400,h_300,q_auto,f_auto/"),
    thumbUrl: data.secure_url.replace("/upload/", "/upload/c_fill,w_200,h_200,q_auto,f_auto/"),
  };
}

async function uploadLocalFallback(file: File): Promise<UploadResult> {
  // For development: generate a placeholder URL with event image hash
  const buffer = await file.arrayBuffer();
  const hashArray = new Uint8Array(buffer.slice(0, 100));
  const hash = Array.from(hashArray).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 12);
  const url = `/api/upload/placeholder?h=${hash}&name=${encodeURIComponent(file.name)}`;

  return {
    url,
    heroUrl: url,
    cardUrl: url,
    thumbUrl: url,
  };
}

export function getResponsiveImageProps(imageUrl: string | null | undefined) {
  if (!imageUrl) return null;

  // Cloudinary responsive srcSet
  if (imageUrl.includes("cloudinary.com")) {
    return {
      src: imageUrl.replace("/upload/", "/upload/c_fill,w_800,q_auto,f_auto/"),
      srcSet: [
        `${imageUrl.replace("/upload/", "/upload/c_fill,w_400,q_auto,f_auto/")} 400w`,
        `${imageUrl.replace("/upload/", "/upload/c_fill,w_800,q_auto,f_auto/")} 800w`,
        `${imageUrl.replace("/upload/", "/upload/c_fill,w_1200,q_auto,f_auto/")} 1200w`,
      ].join(", "),
      sizes: "(max-width: 640px) 400px, (max-width: 1024px) 800px, 1200px",
    };
  }

  return { src: imageUrl };
}
