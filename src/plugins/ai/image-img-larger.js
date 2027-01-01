// @generated wudysoft-api — /api/ai/image/img-larger
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/img-larger","name":"image-img-larger","params":["action"],"required":["action"],"actions":["colorizer","caricature"],"options":{"action":["colorizer","caricature"]},"primary":null,"image":null,"title":"Image Img Larger","kind":"data","resp":["success","result"]};

export default {
  name: "image-img-larger",
  aliases: ["imageimglarger"],
  description: "Image Img Larger (API ai)",
  example: "image-img-larger",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
