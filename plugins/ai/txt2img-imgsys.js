// @generated wudysoft-api — /api/ai/txt2img/imgsys (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/imgsys",
  name: "txt2img-imgsys",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Txt2img Imgsys"
};

export default {
  name: "txt2img-imgsys",
  aliases: ["txt2imgimgsys"],
  description: "Txt2img Imgsys (API ai)",
  example: "txt2img-imgsys <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
