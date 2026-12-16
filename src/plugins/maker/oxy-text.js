// @generated wudysoft-api — /api/maker/oxy-text
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/oxy-text",
  name: "oxy-text",
  params: ["text", "url"],
  required: ["text", "url"],
  primary: "text",
  image: null,
  title: "Oxy Text",
  kind: "data",
  resp: ["success", "url", "session", "error"]
};

export default {
  name: "oxy-text",
  aliases: ["oxytext"],
  description: "Oxy Text (API maker)",
  example: "oxy-text <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
