// @generated wudysoft-api — /api/sticker/fstik (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/fstik","name":"sticker-fstik","params":["action","id"],"required":[],"actions":["search","download"],"options":{"action":["search","download"]},"primary":"id","image":null,"title":"Fstik"};

export default {
  name: "sticker-fstik",
  aliases: ["stickerfstik"],
  description: "Fstik (API sticker)",
  example: "sticker-fstik <id>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
