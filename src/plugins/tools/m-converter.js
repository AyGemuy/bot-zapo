// @generated wudysoft-api — /api/tools/m-converter
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/m-converter","name":"m-converter","params":["media"],"required":["media"],"primary":"media","image":null,"title":"M Converter","kind":"data","resp":["status","msg","available_list","url","content_type","size","file_name","extension"]};

export default {
  name: "m-converter",
  aliases: [],
  description: "M Converter (API tools)",
  example: "m-converter <media>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
