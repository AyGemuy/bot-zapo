// zapo-js mendekripsi edit terenkripsi (secretEncryptedMessage) secara otomatis dan
// core/wa/events.js meneruskannya sebagai `messages.update` (edit) -> index.js menjalankan ulang perintah.
// Plugin ini dipertahankan sebagai penanda agar nama/alias "editedcmd" tetap terdaftar.
export default {
  name: "editedcmd",
  aliases: ["editcmd", "onedit"],
  description: "Mendeteksi pesan yang diedit menjadi perintah bot secara otomatis",
  category: "Handler",
  execute: async () => {},
  before: async () => {}
};
