// @generated wudysoft-api — /api/ai/runner-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/runner-ai",
  name: "runner-ai",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Runner Ai",
  resp: ["chatResponse", "assistantResponseText", "runsQuota", "allChats", "fileRootData"]
};

export default {
  name: "runner-ai",
  aliases: ["runnerai"],
  description: "Runner Ai (API ai)",
  example: "runner-ai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
