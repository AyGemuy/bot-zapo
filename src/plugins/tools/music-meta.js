// @generated wudysoft-api — /api/music/meta
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "music/meta",
  name: "music-meta",
  params: ["id", "list"],
  required: [],
  primary: "id",
  image: null,
  title: "Meta",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "music-meta",
  aliases: ["musicmeta"],
  description: "Meta (API music)",
  example: "music-meta <id>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
