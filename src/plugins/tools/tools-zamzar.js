// @generated wudysoft-api — /api/tools/zamzar
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/zamzar","name":"tools-zamzar","params":["media"],"required":["media"],"primary":"media","image":null,"title":"Zamzar","kind":"data","resp":["status","result","sources","targets","buffer","name"]};

export default {
  name: "tools-zamzar",
  aliases: ["toolszamzar"],
  description: "Zamzar (API tools)",
  example: "tools-zamzar <media>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
