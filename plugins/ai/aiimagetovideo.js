// @generated wudysoft-api — /api/ai/aiimagetovideo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/aiimagetovideo",
  name: "aiimagetovideo",
  params: ["action"],
  required: ["action"],
  actions: ["img2vid", "txt2vid", "txt2img", "status"],
  primary: null,
  image: null,
  title: "Aiimagetovideo",
  resp: ["task_id"]
};

export default {
  name: "aiimagetovideo",
  aliases: [],
  description: "Aiimagetovideo (API ai)",
  example: "aiimagetovideo",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
