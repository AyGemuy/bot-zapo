// @generated wudysoft-api — /api/nsfw/nobokep
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/nobokep",
  name: "nobokep",
  params: ["action", "query", "url"],
  required: ["action"],
  primary: "query",
  image: null,
  title: "Nobokep",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "nobokep",
  aliases: [],
  description: "Nobokep (API nsfw)",
  example: "nobokep <query>",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
