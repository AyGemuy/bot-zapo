// @generated wudysoft-api — /api/sound/voice/cravnn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/voice/cravnn","name":"voice-cravnn","params":["action"],"required":["action"],"actions":["reg_dev","get_bal","auto_claim","list_voice","voice_prev","up_voice","del_voice","tts","clone","chk_task","wait_task"],"options":{"action":["reg_dev","get_bal","auto_claim","list_voice","voice_prev","up_voice","del_voice","tts","clone","chk_task","wait_task"]},"primary":null,"image":null,"title":"Voice Cravnn","resp":["action"]};

export default {
  name: "voice-cravnn",
  aliases: ["voicecravnn"],
  description: "Voice Cravnn (API sound)",
  example: "voice-cravnn",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
