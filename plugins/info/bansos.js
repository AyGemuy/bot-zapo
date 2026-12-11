// @generated wudysoft-api — /api/info/bansos
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "info/bansos",
  name: "bansos",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Bansos",
  kind: "text",
  resp: [
    "status",
    "message",
    "available_data",
    "level",
    "parent_location",
    "data",
    "matched",
    "found_location"
  ]
};

export default {
  name: "bansos",
  aliases: [],
  description: "Bansos (API info)",
  example: "bansos",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
