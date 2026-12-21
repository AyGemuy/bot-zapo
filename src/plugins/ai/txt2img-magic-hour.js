// @generated wudysoft-api — /api/ai/txt2img/magic-hour
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/txt2img/magic-hour","name":"txt2img-magic-hour","params":["action","prompt","task_id","imageUrl","filename"],"required":["action"],"actions":["txt2img","txt2img_status","txt2vid","txt2vid_status","img2vid","img2vid_status","upload"],"options":{"action":["txt2img","txt2img_status","txt2vid","txt2vid_status","img2vid","img2vid_status","upload"]},"primary":"prompt","image":"imageUrl","title":"Txt2img Magic Hour","kind":"data","resp":["success","result"]};

export default {
  name: "txt2img-magic-hour",
  aliases: ["txt2imgmagichour"],
  description: "Txt2img Magic Hour (API ai)",
  example: "txt2img-magic-hour <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
