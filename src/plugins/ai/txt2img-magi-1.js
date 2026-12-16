// @generated wudysoft-api — /api/ai/txt2img/magi-1 (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/magi-1",
  name: "txt2img-magi-1",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Magi 1"
};

export default {
  name: "txt2img-magi-1",
  aliases: ["txt2imgmagi1"],
  description: "Txt2img Magi 1 (API ai)",
  example: "txt2img-magi-1 <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
