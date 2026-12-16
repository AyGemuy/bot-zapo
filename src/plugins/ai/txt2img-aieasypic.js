// @generated wudysoft-api — /api/ai/txt2img/aieasypic (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/aieasypic",
  name: "txt2img-aieasypic",
  params: ["type"],
  required: ["type"],
  primary: "type",
  image: null,
  title: "Txt2img Aieasypic"
};

export default {
  name: "txt2img-aieasypic",
  aliases: ["txt2imgaieasypic"],
  description: "Txt2img Aieasypic (API ai)",
  example: "txt2img-aieasypic <type>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
