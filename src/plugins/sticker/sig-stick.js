// @generated wudysoft-api — /api/sticker/sig-stick (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/sig-stick","name":"sig-stick","params":["query"],"required":["query"],"primary":"query","image":null,"title":"Sig Stick"};

export default {
  name: "sig-stick",
  aliases: ["sigstick"],
  description: "Sig Stick (API sticker)",
  example: "sig-stick <query>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
