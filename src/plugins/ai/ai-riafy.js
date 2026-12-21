// @generated wudysoft-api — /api/ai/riafy (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/riafy","name":"ai-riafy","params":["action","prompt","image","image1","image2","encrypted_payload"],"required":["action"],"actions":["get_styles","dreamer","raphael","age_portrait","baby_face","hair_style","couple_face_swap","portrait","color_changer","decrypt_payload"],"options":{"action":["get_styles","dreamer","raphael","age_portrait","baby_face","hair_style","couple_face_swap","portrait","color_changer","decrypt_payload"]},"primary":"prompt","image":"image","title":"Riafy"};

export default {
  name: "ai-riafy",
  aliases: ["airiafy"],
  description: "Riafy (API ai)",
  example: "ai-riafy <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
