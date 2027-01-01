// @generated wudysoft-api — /api/ai/img2img/draw-ever
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/draw-ever","name":"img2img-draw-ever","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Img2img Draw Ever","kind":"image","resp":["image","prompt"]};

export default {
  name: "img2img-draw-ever",
  aliases: ["img2imgdrawever"],
  description: "Img2img Draw Ever (API ai)",
  example: "img2img-draw-ever <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
