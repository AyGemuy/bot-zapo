// @generated wudysoft-api — /api/ai/picwand (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/picwand",
  name: "picwand",
  params: ["action"],
  required: ["action"],
  actions: ["img2vid", "txt2vid", "status"],
  primary: null,
  image: null,
  title: "Picwand",
  resp: ["task_id"]
};

export default {
  name: "picwand",
  aliases: [],
  description: "Picwand (API ai)",
  example: "picwand",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
