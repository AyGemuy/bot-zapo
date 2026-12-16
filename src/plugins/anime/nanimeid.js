// @generated wudysoft-api — /api/anime/nanimeid
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/nanimeid",
  name: "nanimeid",
  params: ["action"],
  required: ["action"],
  primary: null,
  image: null,
  title: "Nanimeid",
  kind: "data",
  resp: ["status", "action", "total", "aliases", "routes", "result", "_buffer", "_mime"]
};

export default {
  name: "nanimeid",
  aliases: [],
  description: "Nanimeid (API anime)",
  example: "nanimeid",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
