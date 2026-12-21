// @generated wudysoft-api — /api/ai/create-img (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/create-img","name":"createimg","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Create Img"};

export default {
  name: "createimg",
  aliases: ["create-img"],
  description: "Create Img (API ai)",
  example: "createimg <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
