// @generated wudysoft-api — /api/sound/pixabay
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/pixabay",
  name: "pixabay",
  params: ["query"],
  required: ["query"],
  primary: "query",
  image: null,
  title: "Pixabay",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "pixabay",
  aliases: [],
  description: "Pixabay (API sound)",
  example: "pixabay <query>",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
