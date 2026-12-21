// @generated wudysoft-api — /api/sound/voice/resemble-ai (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/voice/resemble-ai","name":"voice-resemble-ai","params":["text"],"required":["text"],"primary":"text","image":null,"title":"Voice Resemble Ai"};

export default {
  name: "voice-resemble-ai",
  aliases: ["voiceresembleai"],
  description: "Voice Resemble Ai (API sound)",
  example: "voice-resemble-ai <text>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
