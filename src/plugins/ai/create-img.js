// @generated wudysoft-api — /api/ai/create-img (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/create-img","name":"create-img","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Create Img"};

export default {
  name: "create-img",
  aliases: ["createimg"],
  description: "Create Img (API ai)",
  example: "create-img <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
