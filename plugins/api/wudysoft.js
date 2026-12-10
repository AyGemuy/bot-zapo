// Endpoint API wudysoft yang belum punya plugin & hasilnya dikenali → perintah (data: src/api/catalog.json). Dimuat TERAKHIR oleh loader agar tidak menimpa plugin lain.
import { buildCommands } from "@/api/wudysoft.js";

export default buildCommands();
