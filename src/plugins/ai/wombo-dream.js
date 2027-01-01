// @generated wudysoft-api — /api/ai/wombo-dream (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/wombo-dream","name":"wombo-dream","params":["action","prompt","style","image","url","img","raw"],"required":["action"],"actions":["text2img","img2img","styles","aspect_ratios","suggest","upload"],"options":{"action":["text2img","img2img","styles","aspect_ratios","suggest","upload"]},"primary":"prompt","image":"image","title":"Wombo Dream","resp":["action"]};

export default {
  name: "wombo-dream",
  aliases: ["wombodream"],
  description: "Wombo Dream (API ai)",
  example: "wombo-dream <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
