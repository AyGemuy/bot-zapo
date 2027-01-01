// @generated wudysoft-api — /api/tools/upscale
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/upscale","name":"tools-upscale","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45],"params":["url","scale","request_from","image","imageUrl","provider","type","level"],"required":[],"primary":"url","image":"imageUrl","title":"Upscale","kind":"image","resp":["result","error","message","success","enhancedUrl","originalUrl","ossUrl","taskId","quota","fullResponse","timestamp","metadata"]};

export default {
  name: "tools-upscale",
  aliases: ["toolsupscale"],
  description: "Upscale (API tools) · 45 versi",
  example: "tools-upscale <url> --v 45",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
