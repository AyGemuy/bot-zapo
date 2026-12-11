// @generated wudysoft-api — /api/info/zodiac
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/zodiac",
  name: "zodiac",
  params: ["zodiac"],
  required: [],
  primary: null,
  image: null,
  title: "Zodiac",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "zodiac",
  aliases: [],
  description: "Zodiac (API info)",
  example: "zodiac",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
