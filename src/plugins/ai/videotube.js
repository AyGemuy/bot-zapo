// @generated wudysoft-api — /api/ai/videotube (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/videotube",
  name: "videotube",
  params: ["action"],
  required: ["action"],
  actions: ["img2vid", "txt2vid", "status"],
  primary: null,
  image: null,
  title: "Videotube",
  resp: ["task_id"]
};

export default {
  name: "videotube",
  aliases: [],
  description: "Videotube (API ai)",
  example: "videotube",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
