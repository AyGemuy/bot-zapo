// @generated wudysoft-api — /api/sound/jungle
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/jungle",
  name: "jungle",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Jungle",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "jungle",
  aliases: [],
  description: "Jungle (API sound)",
  example: "jungle",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
