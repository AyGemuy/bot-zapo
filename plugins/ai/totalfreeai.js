// @generated wudysoft-api — /api/ai/totalfreeai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/totalfreeai",
  name: "totalfreeai",
  params: ["action"],
  required: ["action"],
  actions: ["txt2img", "chat", "swap", "img2stic"],
  primary: null,
  image: null,
  title: "Totalfreeai"
};

export default {
  name: "totalfreeai",
  aliases: [],
  description: "Totalfreeai (API ai)",
  example: "totalfreeai",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
