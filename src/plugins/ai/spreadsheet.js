// @generated wudysoft-api — /api/ai/spreadsheet
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/spreadsheet",
  name: "spreadsheet",
  params: ["prompt"],
  required: ["prompt"],
  primary: "prompt",
  image: null,
  title: "Spreadsheet",
  kind: "data",
  resp: ["success", "data", "error"]
};

export default {
  name: "spreadsheet",
  aliases: [],
  description: "Spreadsheet (API ai)",
  example: "spreadsheet <prompt>",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
