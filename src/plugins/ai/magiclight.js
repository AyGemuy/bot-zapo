// @generated wudysoft-api — /api/ai/magic-light (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/magic-light","name":"magiclight","params":["action","voiceContent","prompt","task_id","loraGroupId","musicIds","key"],"required":["action"],"actions":["register","video","image","audio","enhance","status","list_key","del_key"],"primary":"prompt","image":null,"title":"Magic Light"};

export default {
  name: "magiclight",
  aliases: ["magic-light"],
  description: "Magic Light (API ai)",
  example: "magiclight <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
