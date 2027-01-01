// @generated wudysoft-api — /api/stalker/mlbb (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"stalker/mlbb","name":"stalker-mlbb","versions":[1,2,3,4,5],"params":["uid","zone","action","id","server"],"required":[],"actions":["stalk","heroes","version"],"options":{"action":["stalk","heroes","version"]},"primary":"id","image":null,"title":"Mlbb","resp":["action"]};

export default {
  name: "stalker-mlbb",
  aliases: ["stalkermlbb"],
  description: "Mlbb (API stalker) · 5 versi",
  example: "stalker-mlbb <id> --v 5",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
