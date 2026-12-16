// @generated wudysoft-api — /api/tools/acrobat
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/acrobat",
  name: "acrobat",
  params: ["inputUrl"],
  required: ["inputUrl"],
  primary: "inputUrl",
  image: null,
  title: "Acrobat",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "acrobat",
  aliases: [],
  description: "Acrobat (API tools)",
  example: "acrobat <inputUrl>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
