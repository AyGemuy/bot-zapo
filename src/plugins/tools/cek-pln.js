// @generated wudysoft-api — /api/tools/cek-pln (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cek-pln","name":"cek-pln","versions":[1,2,3],"v":{"1":{"params":["id"],"required":["id"],"kind":"text","resp":["status","message","data"]},"2":{"params":["id"],"required":["id"],"kind":"text","resp":["status","success","message"]},"3":{"params":["id"],"required":["id"],"kind":"text","resp":["status","success","message"]}},"params":["id"],"required":["id"],"primary":"id","image":null,"title":"Cek Pln","kind":"text","resp":["status","success","message"]};

export default {
  name: "cek-pln",
  aliases: ["cekpln"],
  description: "Cek Pln (API tools) · 3 versi",
  example: "cek-pln <id> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
