// @generated wudysoft-api — /api/tools/cartoon
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/cartoon",
  name: "tools-cartoon",
  versions: [1, 2, 3, 4],
  params: ["imageUrl", "image"],
  required: [],
  primary: null,
  image: "imageUrl",
  title: "Cartoon",
  kind: "data",
  resp: ["original", "processed", "download", "result"]
};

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
