// @generated wudysoft-api — /api/tools/api-clone
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/api-clone","name":"api-clone","params":["api","path","apiUrl"],"required":["apiUrl"],"primary":"apiUrl","image":null,"title":"Api Clone","kind":"data","resp":["result"]};

export default {
  name: "api-clone",
  aliases: ["apiclone"],
  description: "Api Clone (API tools)",
  example: "api-clone <apiUrl>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
