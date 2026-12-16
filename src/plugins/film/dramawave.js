// @generated wudysoft-api — /api/film/dramawave
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/dramawave",
  name: "dramawave",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Dramawave",
  kind: "data",
  resp: ["status", "action", "value", "result"]
};

export default {
  name: "dramawave",
  aliases: [],
  description: "Dramawave (API film)",
  example: "dramawave",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
