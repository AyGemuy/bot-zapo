// @generated wudysoft-api — /api/film/free-drama (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/free-drama","name":"free-drama","params":["action"],"required":["action"],"actions":["session","refresh_token","config","home","detail","autoplay","more_like","for_you","recommend","episode","crew","rewards","claim_reward","daily_reward","search","update_settings","download"],"options":{"action":["session","refresh_token","config","home","detail","autoplay","more_like","for_you","recommend","episode","crew","rewards","claim_reward","daily_reward","search","update_settings","download"]},"primary":null,"image":null,"title":"Free Drama","resp":["status","action"]};

export default {
  name: "free-drama",
  aliases: ["freedrama"],
  description: "Free Drama (API film)",
  example: "free-drama",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
