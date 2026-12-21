// @generated wudysoft-api — /api/ai/magic-light (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/magic-light","name":"magic-light","params":["action","voiceContent","prompt","task_id","loraGroupId","musicIds","key"],"required":["action"],"actions":["register","video","image","audio","enhance","status","list_key","del_key"],"options":{"action":["register","video","image","audio","enhance","status","list_key","del_key"]},"primary":"prompt","image":null,"title":"Magic Light"};

export default {
  name: "magic-light",
  aliases: ["magiclight"],
  description: "Magic Light (API ai)",
  example: "magic-light <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
