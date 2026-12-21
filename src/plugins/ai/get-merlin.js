// @generated wudysoft-api — /api/ai/get-merlin (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/get-merlin","name":"get-merlin","params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Get Merlin"};

export default {
  name: "get-merlin",
  aliases: ["getmerlin"],
  description: "Get Merlin (API ai)",
  example: "get-merlin <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
