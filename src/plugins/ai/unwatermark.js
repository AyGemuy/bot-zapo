// @generated wudysoft-api — /api/ai/un-watermark (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/un-watermark","name":"unwatermark","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Un Watermark","resp":["success","error","code"]};

export default {
  name: "unwatermark",
  aliases: ["un-watermark"],
  description: "Un Watermark (API ai)",
  example: "unwatermark",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
