// @generated wudysoft-api — /api/tools/cartoon
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/cartoon","name":"tools-cartoon","versions":[1,2,3,4],"v":{"1":{"params":["imageUrl"],"required":["imageUrl"]},"2":{"params":["imageUrl"],"required":["imageUrl"]},"3":{"params":[],"required":[],"kind":"data","resp":["original","processed","download"]},"4":{"params":["image"],"required":["image"],"kind":"data","resp":["result"]}},"params":["image"],"required":["image"],"primary":null,"image":"image","title":"Cartoon","kind":"data","resp":["result"]};

export default {
  name: "tools-cartoon",
  aliases: ["toolscartoon"],
  description: "Cartoon (API tools) · 4 versi",
  example: "tools-cartoon --v 4",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
