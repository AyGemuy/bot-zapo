// @generated wudysoft-api — /api/tools/orkut (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/orkut","name":"orkut","versions":[1],"v":{"1":{"params":["action","keyorkut","merchant"],"required":["action"],"actions":["deposit","status","mutasi","saldoqr"]}},"params":["action","keyorkut","merchant"],"required":["action"],"actions":["deposit","status","mutasi","saldoqr"],"primary":null,"image":null,"title":"Orkut"};

export default {
  name: "orkut",
  aliases: [],
  description: "Orkut (API tools) · 1 versi",
  example: "orkut --v 1",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
