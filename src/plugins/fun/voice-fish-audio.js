// @generated wudysoft-api — /api/sound/voice/fish-audio (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/voice/fish-audio","name":"voice-fish-audio","params":["action"],"required":["action"],"actions":["reg_dev","list_voice","search_voice","voice_detail","tts"],"options":{"action":["reg_dev","list_voice","search_voice","voice_detail","tts"]},"primary":null,"image":null,"title":"Voice Fish Audio","resp":["action"]};

export default {
  name: "voice-fish-audio",
  aliases: ["voicefishaudio"],
  description: "Voice Fish Audio (API sound)",
  example: "voice-fish-audio",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
