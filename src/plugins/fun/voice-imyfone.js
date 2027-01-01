// @generated wudysoft-api — /api/sound/voice/imyfone (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/voice/imyfone","name":"voice-imyfone","params":["action"],"required":["action"],"actions":["search_tts","create_tts","search_voice","create_voice"],"options":{"action":["search_tts","create_tts","search_voice","create_voice"]},"primary":null,"image":null,"title":"Voice Imyfone"};

export default {
  name: "voice-imyfone",
  aliases: ["voiceimyfone"],
  description: "Voice Imyfone (API sound)",
  example: "voice-imyfone",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
