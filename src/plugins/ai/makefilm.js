// @generated wudysoft-api — /api/ai/makefilm (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/makefilm",
  name: "makefilm",
  params: ["action"],
  required: ["action"],
  actions: ["txt2vid", "img2vid", "status"],
  primary: null,
  image: null,
  title: "Makefilm",
  resp: ["task_id", "error"]
};

export default {
  name: "makefilm",
  aliases: [],
  description: "Makefilm (API ai)",
  example: "makefilm",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
