// @generated wudysoft-api — /api/nsfw/create-porn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"nsfw/create-porn","name":"create-porn","params":["action","query","q","id"],"required":["action"],"actions":["home","search","detail"],"options":{"action":["home","search","detail"]},"primary":"query","image":null,"title":"Create Porn","resp":["status","action"]};

export default {
  name: "create-porn",
  aliases: ["createporn"],
  description: "Create Porn (API nsfw)",
  example: "create-porn <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
