import axios from "axios";
import { fileTypeFromBuffer } from "file-type";
import { autobind } from "@/helper/autobind.js";
/** upload: kumpulan fungsi modul ini dibungkus kelas (instance tunggal; fungsi bernama diekspor sebagai alias). */
class UploadService {
  constructor() {
    autobind(this, ["formatBytes", "upload"]);
  }

  formatBytes(bytes) {
    try {
      if (!bytes || bytes === 0) return "0 Bytes";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / k ** i).toFixed(2)) + " " + (sizes?.[i] || "Bytes");
    } catch {
      return "0 Bytes";
    }
  }

  async upload(buffer) {
    if (!Buffer.isBuffer(buffer)) {
      return {
        status: false,
        message: "Input harus berupa Buffer."
      };
    }
    const type = await fileTypeFromBuffer(buffer);
    const ext = type?.ext || "jpg";
    const mime = type?.mime || "image/jpeg";
    const filename = `upload_${Date.now()}.${ext}`;
    try {
      let form;
      let extra = {};
      if (typeof FormData === "function" && typeof Blob === "function") {
        form = new FormData(); // FormData/Blob bawaan Node
        form.append("files[]", new Blob([buffer], { type: mime }), filename);
      } else {
        const { default: FD } = await import("form-data"); // cadangan (opsional)
        form = new FD();
        form.append("files[]", buffer, { filename, contentType: mime });
        extra = form.getHeaders();
      }
      const response = await axios.post("https://pone.rs/upload.php", form, {
        headers: {
          ...extra,
          Origin: "https://pone.rs",
          Referer: "https://pone.rs/",
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/127.0.0.0 Mobile Safari/537.36"
        },
        timeout: 25e3
      });
      const fileData = response?.data?.files?.[0] ?? null;
      const directUrl = fileData?.url ?? null;
      if (response?.data?.success && directUrl) {
        return {
          status: true,
          url: directUrl,
          filename: fileData.filename || filename,
          hash: fileData.hash ?? null,
          size: fileData.size || buffer.length,
          formattedSize: this.formatBytes(fileData.size || buffer.length),
          ext,
          mime
        };
      }
    } catch {}
    try {
      const fallbackRes = await axios.put("https://put.icu/upload/", buffer, {
        headers: {
          Accept: "application/json",
          "Content-Type": mime,
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        },
        timeout: 25e3
      });
      const directUrl = fallbackRes.data?.direct_url || fallbackRes.data?.url || null;
      if (directUrl) {
        return {
          status: true,
          url: directUrl,
          filename,
          hash: null,
          size: buffer.length,
          formattedSize: this.formatBytes(buffer.length),
          ext,
          mime
        };
      }
    } catch {}
    return {
      status: false,
      message: "Gagal mengunggah media ke server hosting."
    };
  }
}
const uploadService = new UploadService();
const formatBytes = uploadService.formatBytes;
const upload = uploadService.upload;
export default upload;

export { formatBytes, upload };

export { uploadService };
