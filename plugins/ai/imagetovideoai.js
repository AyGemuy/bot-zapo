// @generated wudysoft-api — /api/ai/imagetovideoai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/imagetovideoai",
  name: "imagetovideoai",
  params: ["action"],
  required: ["action"],
  actions: ["img2vid", "txt2vid", "status"],
  primary: null,
  image: null,
  title: "Imagetovideoai",
  resp: ["task_id"]
};

export default {
  name: "imagetovideoai",
  aliases: [],
  description: "Imagetovideoai (API ai)",
  example: "imagetovideoai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
