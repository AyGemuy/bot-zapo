// @generated wudysoft-api — /api/ai/image/unblur-image
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/unblur-image","name":"image-unblur-image","params":["url"],"required":["url"],"primary":"url","image":null,"title":"Image Unblur Image","kind":"data","resp":["status","code","result"]};

export default {
  name: "image-unblur-image",
  aliases: ["imageunblurimage"],
  description: "Image Unblur Image (API ai)",
  example: "image-unblur-image <url>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
