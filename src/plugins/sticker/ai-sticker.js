// @generated wudysoft-api — /api/sticker/ai-sticker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sticker/ai-sticker","name":"ai-sticker","params":["action","search","id","prompt","img"],"required":["action"],"actions":["tags","search","related","emoji","suggestions","add_prompt","prompt_status","cancel_prompt","add_face","face_status","cancel_face"],"options":{"action":["tags","search","related","emoji","suggestions","add_prompt","prompt_status","cancel_prompt","add_face","face_status","cancel_face"]},"primary":"prompt","image":"img","title":"Ai Sticker"};

export default {
  name: "ai-sticker",
  aliases: ["aisticker"],
  description: "Ai Sticker (API sticker)",
  example: "ai-sticker <prompt>",
  category: "Sticker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
