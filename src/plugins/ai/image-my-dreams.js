// @generated wudysoft-api — /api/ai/image/my-dreams
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"ai/image/my-dreams","name":"image-my-dreams","params":["image"],"required":["image"],"primary":null,"image":"image","title":"Image My Dreams","kind":"image","resp":["success","images","state","meta","error"]};

export default {
  name: "image-my-dreams",
  aliases: ["imagemydreams"],
  description: "Image My Dreams (API ai)",
  example: "image-my-dreams",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
