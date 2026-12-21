// @generated wudysoft-api — /api/download/step-2-down (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/step-2-down","name":"step2down","params":["url","prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Step 2 Down"};

export default {
  name: "step2down",
  aliases: ["step-2-down"],
  description: "Step 2 Down (API download)",
  example: "step2down <prompt>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
