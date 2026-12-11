// @generated wudysoft-api — /api/anime/mobinime
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "anime/mobinime",
  name: "mobinime",
  params: ["action"],
  required: ["action"],
  actions: ["home", "list", "genres", "search", "detail", "stream"],
  primary: null,
  image: null,
  title: "Mobinime",
  kind: "data",
  resp: ["status", "action", "result"]
};

export default {
  name: "mobinime",
  aliases: [],
  description: "Mobinime (API anime)",
  example: "mobinime",
  category: "Anime",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
