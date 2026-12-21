// @generated wudysoft-api — /api/ai/un-watermark (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/un-watermark","name":"un-watermark","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Un Watermark","resp":["success","error","code"]};

export default {
  name: "un-watermark",
  aliases: ["unwatermark"],
  description: "Un Watermark (API ai)",
  example: "un-watermark",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
