// @generated wudysoft-api — /api/ai/pixara
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/pixara","name":"pixara","params":["action","prompt","imageUrl","task_id"],"required":["action"],"actions":["models","txt2img","txt2vid","img2vid","status"],"options":{"action":["models","txt2img","txt2vid","img2vid","status"]},"primary":"prompt","image":"imageUrl","title":"Pixara","kind":"text","resp":["success","type","models","error","status","progress","result","metadata","task_id","message","rawData"]};

export default {
  name: "pixara",
  aliases: [],
  description: "Pixara (API ai)",
  example: "pixara <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
