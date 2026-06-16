import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { app, shouldEnableFirebase } from "./firebase";

const getStore = () => getStorage(app);

function dataUrlToBlob(dataUrl: string): Blob {
  const parts = dataUrl.split(",");
  const mime = parts[0]?.match(/:(.*?);/)?.[1] ?? "image/webp";
  const bstr = atob(parts[1]);
  const n = bstr.length;
  const u8 = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    u8[i] = bstr.charCodeAt(i);
  }
  return new Blob([u8], { type: mime });
}

export type UploadType = "prize_thumb" | "prize_large" | "bg" | "logo";

export interface UploadResult {
  success: boolean;
  url?: string;
  error?: string;
}

export async function uploadImage(
  file: Blob | string,
  type: UploadType,
  prizeId?: string,
): Promise<UploadResult> {
  if (!shouldEnableFirebase()) {
    return {
      success: false,
      error: "Firebase 未配置，无法上传图片",
    };
  }

  try {
    const blob = typeof file === "string" ? dataUrlToBlob(file) : file;
    const storage = getStore();
    
    let path: string;
    switch (type) {
      case "prize_thumb":
        if (!prizeId) {
          return { success: false, error: "缺少奖品ID" };
        }
        path = `prizes/${prizeId}/thumb.webp`;
        break;
      case "prize_large":
        if (!prizeId) {
          return { success: false, error: "缺少奖品ID" };
        }
        path = `prizes/${prizeId}/large.webp`;
        break;
      case "bg":
        path = "bg/bg.webp";
        break;
      case "logo":
        path = "logo/logo.png";
        break;
      default:
        return { success: false, error: "未知上传类型" };
    }

    await uploadBytesResumable(ref(storage, path), blob);
    const downloadURL = await getDownloadURL(ref(storage, path));

    if (!downloadURL.startsWith("https://")) {
      return {
        success: false,
        error: "上传失败：返回的 URL 不是 HTTPS",
      };
    }

    return {
      success: true,
      url: downloadURL,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "上传失败",
    };
  }
}

export function isValidImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith("blob:")) return false;
  if (url.startsWith("data:image/")) return false;
  return url.startsWith("https://");
}

export function cleanImageUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("blob:")) return undefined;
  if (url.startsWith("data:image/")) return undefined;
  return url;
}