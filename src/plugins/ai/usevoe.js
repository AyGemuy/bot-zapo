// @generated wudysoft-api — /api/ai/usevoe (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/usevoe",
  name: "usevoe",
  params: ["action"],
  required: ["action"],
  actions: ["text_to_prompt", "random_lyrics", "txt2music", "txt2img", "gen_lyrics", "status"],
  primary: null,
  image: null,
  title: "Usevoe",
  resp: ["task_id"]
};

export default {
  name: "usevoe",
  aliases: [],
  description: "Usevoe (API ai)",
  example: "usevoe",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
