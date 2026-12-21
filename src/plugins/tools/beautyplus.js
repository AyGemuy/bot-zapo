// @generated wudysoft-api — /api/tools/beautyplus (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/beautyplus","name":"beautyplus","params":["action","msg_id","msgId","id","image","url","file","style_image","styleImage","image_url","imageUrl","task_id","taskId","video_url","videoUrl","video","id_list","idList","ids"],"required":["action"],"actions":["query","enhance","colorize","cartoon","human_mask","makeup_transfer","beauty_shape","query_beauty_shape","repair_video","query_video","status"],"primary":"url","image":"imageUrl","title":"Beautyplus","resp":["action"]};

export default {
  name: "beautyplus",
  aliases: [],
  description: "Beautyplus (API tools)",
  example: "beautyplus <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
