// @generated wudysoft-api — /api/tools/free-api
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/free-api",
  name: "free-api",
  params: ["fzsid"],
  required: [],
  primary: null,
  image: null,
  title: "Free Api",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "free-api",
  aliases: ["freeapi"],
  description: "Free Api (API tools)",
  example: "free-api",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
