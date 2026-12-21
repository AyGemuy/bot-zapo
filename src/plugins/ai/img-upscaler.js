// @generated wudysoft-api — /api/ai/img-upscaler
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-upscaler","name":"img-upscaler","params":[],"required":[],"primary":null,"image":null,"title":"Img Upscaler","kind":"text","resp":["success","message","result","job_id","poll_data"]};

export default {
  name: "img-upscaler",
  aliases: ["imgupscaler"],
  description: "Img Upscaler (API ai)",
  example: "img-upscaler",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
