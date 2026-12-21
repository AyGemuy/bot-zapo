// @generated wudysoft-api — /api/ai/image/angle-changer
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/angle-changer","name":"image-angle-changer","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Image Angle Changer","kind":"text","resp":["result","request_id","message","error"]};

export default {
  name: "image-angle-changer",
  aliases: ["imageanglechanger"],
  description: "Image Angle Changer (API ai)",
  example: "image-angle-changer",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
