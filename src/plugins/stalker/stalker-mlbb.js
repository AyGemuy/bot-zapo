// @generated wudysoft-api — /api/stalker/mlbb (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/mlbb","name":"stalker-mlbb","versions":[1,2,3,4],"v":{"1":{"params":["uid","zone"],"required":["uid","zone"]},"2":{"params":["uid","zone"],"required":["uid","zone"]},"3":{"params":["uid","zone"],"required":["uid","zone"]},"4":{"params":["uid","zone"],"required":["uid","zone"]}},"params":["uid","zone"],"required":["uid","zone"],"primary":"uid","image":null,"title":"Mlbb"};

export default {
  name: "stalker-mlbb",
  aliases: ["stalkermlbb"],
  description: "Mlbb (API stalker) · 4 versi",
  example: "stalker-mlbb <uid> --v 4",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
