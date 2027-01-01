// @generated wudysoft-api — /api/ai/ezmaker (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/ezmaker","name":"ezmaker","params":["action","url","type","fingerprint","raw"],"required":["action"],"actions":["remove_watermark","remove_bg","enhance","magic_eraser","remove_object","upscale","run_tool","create_task","check_status","tools","app_info"],"options":{"action":["remove_watermark","remove_bg","enhance","magic_eraser","remove_object","upscale","run_tool","create_task","check_status","tools","app_info"]},"primary":"url","image":null,"title":"Ezmaker","resp":["action"]};

export default {
  name: "ezmaker",
  aliases: [],
  description: "Ezmaker (API ai)",
  example: "ezmaker <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
