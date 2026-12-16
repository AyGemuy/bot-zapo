// @generated wudysoft-api — /api/maker/photomania
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/photomania",
  name: "photomania",
  params: ["effectIndex", "trim", "imageUrl"],
  required: [],
  primary: null,
  image: "imageUrl",
  title: "Photomania",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "photomania",
  aliases: [],
  description: "Photomania (API maker)",
  example: "photomania",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
