// @generated wudysoft-api — /api/nsfw/area51 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/area51","name":"area51","params":["action","query","url"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"query","image":null,"title":"Area51"};

export default {
  name: "area51",
  aliases: [],
  description: "Area51 (API nsfw)",
  example: "area51 <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
