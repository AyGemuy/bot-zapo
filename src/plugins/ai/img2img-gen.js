// @generated wudysoft-api — /api/ai/img2img/gen
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/gen","name":"img2img-gen","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36],"params":["imageUrl","action","prompt","task_id","image"],"required":[],"actions":["create","status","txt2img","img2img","figure","ghibli"],"options":{"action":["create","status","txt2img","img2img","figure","ghibli"]},"primary":"prompt","image":"imageUrl","title":"Img2img Gen","kind":"image","resp":["success","error","imageUrl","result","processingTime","creditsUsed","sessionId","imageUrls","originalImageUrls","message","code","retryCount"]};

export default {
  name: "img2img-gen",
  aliases: ["img2imggen"],
  description: "Img2img Gen (API ai) · 35 versi",
  example: "img2img-gen <prompt> --v 36",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
