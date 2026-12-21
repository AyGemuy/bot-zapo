// @generated wudysoft-api — /api/ai/quill-bot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/quill-bot","name":"quill-bot","params":[],"required":[],"primary":null,"image":null,"title":"Quill Bot","resp":["success","error","mode","token","timestamp","partial"]};

export default {
  name: "quill-bot",
  aliases: ["quillbot"],
  description: "Quill Bot (API ai)",
  example: "quill-bot",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
