// @generated wudysoft-api — /api/ai/img2img/ghibli
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img2img/ghibli","name":"img2img-ghibli","versions":[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17],"params":["imageUrl","action","prompt"],"required":[],"actions":["generate","status","templates","txt2img","img2img"],"options":{"action":["generate","status","templates","txt2img","img2img"]},"primary":"prompt","image":"imageUrl","title":"Img2img Ghibli","kind":"image","resp":["success","code","result","status","template","processed_count","error","url","availableTools","imageUrl","progress"]};

export default {
  name: "img2img-ghibli",
  aliases: ["img2imgghibli"],
  description: "Img2img Ghibli (API ai) · 17 versi",
  example: "img2img-ghibli <prompt> --v 17",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
