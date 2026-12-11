// @generated wudysoft-api — /api/info/free-fire
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/free-fire",
  name: "info-free-fire",
  params: ["action"],
  required: ["action"],
  actions: ["search", "profile", "stats", "items"],
  primary: null,
  image: null,
  title: "Free Fire",
  kind: "data",
  resp: ["action", "result"]
};

export default {
  name: "info-free-fire",
  aliases: ["infofreefire"],
  description: "Free Fire (API info)",
  example: "info-free-fire",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
