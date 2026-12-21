// @generated wudysoft-api — /api/info/youtube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/youtube","name":"info-youtube","versions":[1],"v":{"1":{"params":["action","query","url"],"required":["action"],"actions":["search","download"],"resp":["status","action"]}},"params":["action","query","url"],"required":["action"],"actions":["search","download"],"primary":"query","image":null,"title":"Youtube","resp":["status","action"]};

export default {
  name: "info-youtube",
  aliases: ["infoyoutube"],
  description: "Youtube (API info) · 1 versi",
  example: "info-youtube <query> --v 1",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
