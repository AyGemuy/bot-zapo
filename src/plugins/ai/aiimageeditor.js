// @generated wudysoft-api — /api/ai/ai-image-editor (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ai-image-editor","name":"aiimageeditor","params":["action","prompt","task_id"],"required":["action"],"actions":["generate","styles","status"],"primary":"prompt","image":null,"title":"Ai Image Editor"};

export default {
  name: "aiimageeditor",
  aliases: ["ai-image-editor"],
  description: "Ai Image Editor (API ai)",
  example: "aiimageeditor <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
