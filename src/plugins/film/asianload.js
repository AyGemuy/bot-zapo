// @generated wudysoft-api — /api/film/asianload
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "film/asianload",
  name: "asianload",
  params: ["action"],
  required: [],
  actions: ["search", "detail", "episode", "download"],
  primary: null,
  image: null,
  title: "Asianload",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "asianload",
  aliases: [],
  description: "Asianload (API film)",
  example: "asianload",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
