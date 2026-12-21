// @generated wudysoft-api — /api/ai/img-2-prompt (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-2-prompt","name":"img2prompt","versions":[1,2,3,4,5,6,7,8,9,10,11],"v":{"1":{"params":["url","prompt","imageUrl"],"required":["imageUrl"]},"2":{"params":["imageUrl"],"required":["imageUrl"]},"3":{"params":["imageUrl"],"required":["imageUrl"],"kind":"data","resp":["result"]},"4":{"params":["imageUrl"],"required":["imageUrl"]},"5":{"params":["imageUrl"],"required":["imageUrl"]},"6":{"params":["imageUrl","model","language","resize"],"required":["imageUrl"]},"7":{"params":["imageUrl"],"required":["imageUrl"]},"8":{"params":["imageUrl"],"required":["imageUrl"],"kind":"text","resp":["description","rawParsedObjects"]},"9":{"params":["imageUrl"],"required":["imageUrl"]},"10":{"params":["imageUrl"],"required":["imageUrl"]},"11":{"params":["imageUrl"],"required":["imageUrl"],"resp":["success","error","errorDetails"]}},"params":["imageUrl"],"required":["imageUrl"],"primary":null,"image":"imageUrl","title":"Img 2 Prompt","resp":["success","error","errorDetails"]};

export default {
  name: "img2prompt",
  aliases: ["img-2-prompt"],
  description: "Img 2 Prompt (API ai) · 11 versi",
  example: "img2prompt --v 11",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
