// @generated wudysoft-api — /api/tools/fsymbol
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/fsymbol",
  name: "fsymbol",
  params: ["text"],
  required: ["text"],
  primary: "text",
  image: null,
  title: "Fsymbol",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "fsymbol",
  aliases: [],
  description: "Fsymbol (API tools)",
  example: "fsymbol <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
