// @generated wudysoft-api — /api/ai/mateai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/mateai","name":"mateai","params":["action","token","uid","prompt","messages","mode","status_mode","taskId","task_id","id","query","keyword","q"],"required":["action"],"actions":["chat","image","video","status","search","list"],"options":{"action":["chat","image","video","status","search","list"]},"primary":"prompt","image":null,"title":"Mateai","resp":["action"]};

export default {
  name: "mateai",
  aliases: [],
  description: "Mateai (API ai)",
  example: "mateai <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
