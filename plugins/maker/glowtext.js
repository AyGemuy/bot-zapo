// @generated wudysoft-api — /api/maker/glowtext
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/glowtext",
  name: "glowtext",
  params: ["effect", "text"],
  required: [],
  primary: "text",
  image: null,
  title: "Glowtext",
  kind: "data",
  resp: ["url"]
};

export default {
  name: "glowtext",
  aliases: [],
  description: "Glowtext (API maker)",
  example: "glowtext <text>",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
