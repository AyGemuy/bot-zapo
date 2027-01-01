// @generated wudysoft-api — /api/search/google (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"search/google","name":"google","params":["action","q","raw","image","filename"],"required":["action"],"actions":["suggest","suggest_vertical","ai_suggest","calculate","convert_unit","news","top_news","trends","youtube","translate","translate_languages","tts","ocr","translate_image","lens_url","lens_upload","lens_tab_url","lens_query_url","search_url","ai_mode_url","app_info","variations_seed"],"options":{"action":["suggest","suggest_vertical","ai_suggest","calculate","convert_unit","news","top_news","trends","youtube","translate","translate_languages","tts","ocr","translate_image","lens_url","lens_upload","lens_tab_url","lens_query_url","search_url","ai_mode_url","app_info","variations_seed"]},"primary":"q","image":"image","title":"Google","resp":["action"]};

export default {
  name: "google",
  aliases: [],
  description: "Google (API search)",
  example: "google <q>",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
