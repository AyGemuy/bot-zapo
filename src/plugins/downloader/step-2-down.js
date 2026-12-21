// @generated wudysoft-api — /api/download/step-2-down (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"download/step-2-down","name":"step-2-down","params":["prompt","url"],"required":["prompt"],"primary":"prompt","image":null,"title":"Step 2 Down"};

export default {
  name: "step-2-down",
  aliases: ["step2down"],
  description: "Step 2 Down (API download)",
  example: "step-2-down <prompt>",
  category: "Downloader",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
