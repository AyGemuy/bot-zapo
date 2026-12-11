// @generated wudysoft-api — /api/sound/xeno
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "sound/xeno",
  name: "xeno",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Xeno",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "xeno",
  aliases: [],
  description: "Xeno (API sound)",
  example: "xeno",
  category: "Fun",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
