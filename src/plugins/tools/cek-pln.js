// @generated wudysoft-api — /api/tools/cek-pln
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/cek-pln",
  name: "cek-pln",
  versions: [1, 2, 3],
  params: ["id"],
  required: ["id"],
  primary: "id",
  image: null,
  title: "Cek Pln",
  kind: "text",
  resp: ["status", "message", "data", "success"]
};

export default {
  name: "cek-pln",
  aliases: ["cekpln"],
  description: "Cek Pln (API tools) · 3 versi",
  example: "cek-pln <id> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
