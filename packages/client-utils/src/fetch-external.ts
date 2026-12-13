export async function fetchExternalBlob(
  url: string,
  init?: RequestInit
): Promise<Blob> {
  const response = await globalThis.fetch(url, {
    mode: "cors",
    credentials: "omit",
    ...init,
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }
  return response.blob();
}

function convertImageViaCanvas(url: string): Promise<string | null> {
  if (typeof window === "undefined" || !window.Image) {
    return Promise.resolve(null);
  }
  return new Promise<string | null>((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width || 40;
        canvas.height = img.naturalHeight || img.height || 40;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const dataUrl = canvas.toDataURL("image/png");
        resolve(dataUrl);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = () =>
      reject(new Error("FileReader failed to encode image"));
    reader.readAsDataURL(blob);
  });
}

export async function fetchExternalImageAsBase64(
  imageUrl: string
): Promise<string | null> {
  if (!imageUrl) {
    return null;
  }
  if (imageUrl.startsWith("data:image/")) {
    return imageUrl;
  }

  try {
    const blob = await fetchExternalBlob(imageUrl);
    return await blobToDataUrl(blob);
  } catch {
    let canvasResult: string | null = null;
    try {
      canvasResult = await convertImageViaCanvas(imageUrl);
    } catch {
      canvasResult = null;
    }
    if (canvasResult) {
      return canvasResult;
    }
  }

  try {
    const cacheBusterUrl = imageUrl.includes("?")
      ? `${imageUrl}&t=${Date.now()}`
      : `${imageUrl}?t=${Date.now()}`;
    const blob = await fetchExternalBlob(cacheBusterUrl);
    return await blobToDataUrl(blob);
  } catch {
    return null;
  }
}
