// @generated wudysoft-api — /api/maker/textgiraffe
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/textgiraffe",
  name: "textgiraffe",
  params: ["text", "style", "page"],
  required: [],
  primary: "text",
  image: null,
  title: "Textgiraffe",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "textgiraffe",
  aliases: [],
  description: "Textgiraffe (API maker)",
  example: "textgiraffe <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
