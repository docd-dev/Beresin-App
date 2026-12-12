export interface LoadedImagePayload {
  base64: string;
  mimeType: string;
  previewUrl: string;
  fileName: string;
}

export function fileToImagePayload(file: File): Promise<LoadedImagePayload> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        reject(new Error("Failed to read image file."));
        return;
      }
      resolve({
        base64: result,
        mimeType: file.type || "image/jpeg",
        previewUrl: result,
        fileName: file.name,
      });
    };
    reader.onerror = () => reject(new Error("Could not read image file."));
    reader.readAsDataURL(file);
  });
}

export async function urlToImagePayload(
  url: string,
  fileName: string
): Promise<LoadedImagePayload> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Unable to load sample image (${response.status}).`);
  }
  const blob = await response.blob();
  const file = new File([blob], fileName, { type: blob.type || "image/jpeg" });
  return fileToImagePayload(file);
}

export function formatIdr(amount: number, currency = "IDR"): string {
  const safeNum = Number.isFinite(amount) ? amount : 0;
  if (currency.toUpperCase() === "IDR") {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(safeNum);
  }
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(safeNum);
}
