// @generated wudysoft-api — /api/ai/img-upscaler
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-upscaler","name":"imgupscaler","params":[],"required":[],"primary":null,"image":null,"title":"Img Upscaler","kind":"text","resp":["success","message","result","job_id","poll_data"]};

export default {
  name: "imgupscaler",
  aliases: ["img-upscaler"],
  description: "Img Upscaler (API ai)",
  example: "imgupscaler",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
