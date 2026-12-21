// @generated wudysoft-api — /api/ai/image/z-image
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/z-image","name":"image-z-image","versions":[1,2,3,4],"v":{"1":{"params":["prompt"],"required":["prompt"],"kind":"image","resp":["taskId","images","success"]},"2":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["base","result"]},"3":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["status","id","result"]},"4":{"params":["prompt"],"required":["prompt"],"kind":"data","resp":["uuid","urls","task"]}},"params":["prompt"],"required":["prompt"],"primary":"prompt","image":null,"title":"Image Z Image","kind":"data","resp":["uuid","urls","task"]};

export default {
  name: "image-z-image",
  aliases: ["imagezimage"],
  description: "Image Z Image (API ai) · 4 versi",
  example: "image-z-image <prompt> --v 4",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
