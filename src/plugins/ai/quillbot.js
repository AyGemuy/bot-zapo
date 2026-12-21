// @generated wudysoft-api — /api/ai/quill-bot (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/quill-bot","name":"quillbot","params":[],"required":[],"primary":null,"image":null,"title":"Quill Bot","resp":["success","error","mode","token","timestamp","partial"]};

export default {
  name: "quillbot",
  aliases: ["quill-bot"],
  description: "Quill Bot (API ai)",
  example: "quillbot",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
