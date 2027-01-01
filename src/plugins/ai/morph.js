// @generated wudysoft-api — /api/ai/morph (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/morph","name":"morph","versions":[1,2],"params":["action","url","style","image","img","raw"],"required":["action"],"actions":["reg_dev","list_morph","list_video","morph","video","chk_video","edit","retake","enhance","aimorph","chat_edit","remove_object","inpaint","video_custom","query_video","styles","video_styles","chat_presets"],"options":{"action":["reg_dev","list_morph","list_video","morph","video","chk_video","edit","retake","enhance","aimorph","chat_edit","remove_object","inpaint","video_custom","query_video","styles","video_styles","chat_presets"]},"primary":"url","image":"image","title":"Morph","resp":["action"]};

export default {
  name: "morph",
  aliases: [],
  description: "Morph (API ai) · 2 versi",
  example: "morph <url> --v 2",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
