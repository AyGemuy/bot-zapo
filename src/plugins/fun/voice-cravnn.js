// @generated wudysoft-api — /api/sound/voice/cravnn (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"sound/voice/cravnn","name":"voice-cravnn","params":["action","audio","name","upload_id","id","text","preset_id","voice_id","task_id","gen_id","messages","prompt","premise","lyrics","theme","topic","code"],"required":["action"],"actions":["reg_dev","get_bal","auto_claim","list_voice","voice_prev","up_voice","del_voice","tts","clone","chk_task","wait_task","cancel_gen","del_hist","fav_hist","fix_txt","chat_ai","gen_story","gen_song","gen_lyr","song_hist","ref_code","claim_ref"],"primary":"prompt","image":null,"title":"Voice Cravnn","resp":["action"]};

export default {
  name: "voice-cravnn",
  aliases: ["voicecravnn"],
  description: "Voice Cravnn (API sound)",
  example: "voice-cravnn <prompt>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
