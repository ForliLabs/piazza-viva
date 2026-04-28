import { describe, it, expect } from "vitest";
import { validateImage } from "@/lib/upload";

describe("upload validation", () => {
  it("rejects files larger than 5MB", () => {
    const bigFile = new File([new ArrayBuffer(6 * 1024 * 1024)], "big.jpg", {
      type: "image/jpeg",
    });
    const error = validateImage(bigFile);
    expect(error).toBe("File troppo grande. Massimo 5MB.");
  });

  it("rejects unsupported file types", () => {
    const gifFile = new File(["data"], "image.gif", { type: "image/gif" });
    const error = validateImage(gifFile);
    expect(error).toBe("Formato non supportato. Usa JPEG, PNG o WebP.");
  });

  it("accepts valid JPEG files", () => {
    const file = new File(["data"], "photo.jpg", { type: "image/jpeg" });
    const error = validateImage(file);
    expect(error).toBeNull();
  });

  it("accepts valid PNG files", () => {
    const file = new File(["data"], "photo.png", { type: "image/png" });
    expect(validateImage(file)).toBeNull();
  });

  it("accepts valid WebP files", () => {
    const file = new File(["data"], "photo.webp", { type: "image/webp" });
    expect(validateImage(file)).toBeNull();
  });
});
