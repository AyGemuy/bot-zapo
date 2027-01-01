// @generated wudysoft-api — /api/ai/img-2-prompt
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/img-2-prompt","name":"img-2-prompt","versions":[1,2,3,4,5,6,7,8,9,10,11],"params":["imageUrl","prompt","url","action","language","image","img","input","raw","model","resize"],"required":[],"actions":["image_to_prompt","remix","describe","styles","credits","proxy","image_status","task_status"],"options":{"action":["image_to_prompt","remix","describe","styles","credits","proxy","image_status","task_status"]},"primary":"prompt","image":"imageUrl","title":"Img 2 Prompt","kind":"text","resp":["success","error","errorDetails","result","action","description","rawParsedObjects"]};

export default {
  name: "img-2-prompt",
  aliases: ["img2prompt"],
  description: "Img 2 Prompt (API ai) · 11 versi",
  example: "img-2-prompt <prompt> --v 11",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
