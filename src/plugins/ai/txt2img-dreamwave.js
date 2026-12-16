// @generated wudysoft-api — /api/ai/txt2img/dreamwave (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/dreamwave",
  name: "txt2img-dreamwave",
  params: ["action"],
  required: ["action"],
  actions: ["create", "status"],
  primary: null,
  image: null,
  title: "Txt2img Dreamwave",
  resp: ["task_ids", "output_filenames"]
};

export default {
  name: "txt2img-dreamwave",
  aliases: ["txt2imgdreamwave"],
  description: "Txt2img Dreamwave (API ai)",
  example: "txt2img-dreamwave",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
