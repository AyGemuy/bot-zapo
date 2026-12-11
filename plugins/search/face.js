// @generated wudysoft-api — /api/search/face
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "search/face",
  name: "face",
  params: ["image"],
  required: ["image"],
  primary: null,
  image: "image",
  title: "Face",
  kind: "data",
  resp: ["result", "uuid"]
};

export default {
  name: "face",
  aliases: [],
  description: "Face (API search)",
  example: "face",
  category: "Search",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
