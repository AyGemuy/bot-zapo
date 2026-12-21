// @generated wudysoft-api — /api/ai/best-photo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/best-photo","name":"bestphoto","params":["action","email","password","prompt","imageUrl","taskId","key"],"required":["action"],"actions":["register","login","user_info","txt2img","img2img","txt2vid","img2vid","status_txt2img","status_img2img","status_vid","list_key","del_key"],"primary":"prompt","image":"imageUrl","title":"Best Photo"};

export default {
  name: "bestphoto",
  aliases: ["best-photo"],
  description: "Best Photo (API ai)",
  example: "bestphoto <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
