// @generated wudysoft-api — /api/nsfw/thothub
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/thothub",
  name: "thothub",
  params: ["action"],
  required: ["action"],
  actions: ["search", "detail"],
  primary: null,
  image: null,
  title: "Thothub",
  kind: "data",
  resp: ["success", "result"]
};

export default {
  name: "thothub",
  aliases: [],
  description: "Thothub (API nsfw)",
  example: "thothub",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
