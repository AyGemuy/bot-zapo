// @generated wudysoft-api — /api/maker/text-giraffe
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/text-giraffe","name":"text-giraffe","params":["text","style","page"],"required":[],"primary":"text","image":null,"title":"Text Giraffe","kind":"data","resp":["result"]};

export default {
  name: "text-giraffe",
  aliases: ["textgiraffe"],
  description: "Text Giraffe (API maker)",
  example: "text-giraffe <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
