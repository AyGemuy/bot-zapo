// @generated wudysoft-api — /api/apps/gplay/dl (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/gplay/dl","name":"gplay-dl","versions":[1,2,3],"v":{"1":{"params":["query"],"required":["query"],"kind":"text","resp":["error","message","source","status","download","detail"]},"2":{"params":["url"],"required":["url"],"kind":"text","resp":["success","message","download","details","version_code","channel"]},"3":{"params":["query"],"required":["query"],"resp":["status","type","pkg","arch","dl_url","meta","error"]}},"params":["query"],"required":["query"],"primary":"query","image":null,"title":"Gplay Dl","resp":["status","type","pkg","arch","dl_url","meta","error"]};

export default {
  name: "gplay-dl",
  aliases: ["gplaydl"],
  description: "Gplay Dl (API apps) · 3 versi",
  example: "gplay-dl <query> --v 3",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
