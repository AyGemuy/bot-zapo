// @generated wudysoft-api — /api/tools/colorize
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/colorize",
  name: "colorize",
  versions: [1, 2, 3, 4, 5, 6],
  params: ["imageUrl"],
  required: ["imageUrl"],
  primary: null,
  image: "imageUrl",
  title: "Colorize",
  kind: "data",
  resp: ["result", "error", "token", "mode", "appId", "prompt"]
};

export default {
  name: "colorize",
  aliases: [],
  description: "Colorize (API tools) · 6 versi",
  example: "colorize --v 6",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
