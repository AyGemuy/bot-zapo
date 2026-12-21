// @generated wudysoft-api — /api/ai/txt2img/dream-wave (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/dream-wave","name":"txt2img-dream-wave","params":["action","prompt","task_id"],"required":["action"],"actions":["create","status"],"options":{"action":["create","status"]},"primary":"prompt","image":null,"title":"Txt2img Dream Wave","resp":["task_ids","output_filenames"]};

export default {
  name: "txt2img-dream-wave",
  aliases: ["txt2imgdreamwave"],
  description: "Txt2img Dream Wave (API ai)",
  example: "txt2img-dream-wave <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
