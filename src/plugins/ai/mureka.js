// @generated wudysoft-api — /api/ai/mureka (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/mureka","name":"mureka","params":["action"],"required":["action"],"actions":["reg_dev","refresh","claim_credit","profile","models","prompt_tags","random_prompt","random_styles","trending","feed_flow","search","search_suggestions","generate","feed_list","feed_detail","song_detail","wait_song"],"options":{"action":["reg_dev","refresh","claim_credit","profile","models","prompt_tags","random_prompt","random_styles","trending","feed_flow","search","search_suggestions","generate","feed_list","feed_detail","song_detail","wait_song"]},"primary":null,"image":null,"title":"Mureka","resp":["action"]};

export default {
  name: "mureka",
  aliases: [],
  description: "Mureka (API ai)",
  example: "mureka",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
