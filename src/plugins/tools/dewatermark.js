// @generated wudysoft-api — /api/tools/de-watermark
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/de-watermark","name":"dewatermark","params":["url"],"required":["url"],"primary":"url","image":null,"title":"De Watermark","kind":"data","resp":["url","error"]};

export default {
  name: "dewatermark",
  aliases: ["de-watermark"],
  description: "De Watermark (API tools)",
  example: "dewatermark <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
