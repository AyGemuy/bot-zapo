// @generated wudysoft-api — /api/tools/de-watermark
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/de-watermark","name":"de-watermark","params":["url"],"required":["url"],"primary":"url","image":null,"title":"De Watermark","kind":"data","resp":["url","error"]};

export default {
  name: "de-watermark",
  aliases: ["dewatermark"],
  description: "De Watermark (API tools)",
  example: "de-watermark <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
