// @generated wudysoft-api — /api/tools/braille
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/braille","name":"braille","versions":[1,2],"v":{"1":{"params":["action","imageUrl","text"],"required":[],"actions":["image","text"]},"2":{"params":["action","text","url"],"required":[],"actions":["text","image"],"kind":"data","resp":["result"]}},"params":["action","text","url"],"required":[],"actions":["text","image"],"primary":"text","image":null,"title":"Braille","kind":"data","resp":["result"]};

export default {
  name: "braille",
  aliases: [],
  description: "Braille (API tools) · 2 versi",
  example: "braille <text> --v 2",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
