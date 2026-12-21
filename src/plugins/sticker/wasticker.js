// @generated wudysoft-api — /api/sticker/wa-sticker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/wa-sticker","name":"wasticker","params":["action","query","img_id","img_type","style"],"required":["action"],"actions":["search","latest","download","style_list","styles"],"primary":"query","image":null,"title":"Wa Sticker"};

export default {
  name: "wasticker",
  aliases: ["wa-sticker"],
  description: "Wa Sticker (API sticker)",
  example: "wasticker <query>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
