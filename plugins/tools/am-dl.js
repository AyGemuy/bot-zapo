// @generated wudysoft-api — /api/tools/am-dl
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/am-dl",
  name: "am-dl",
  params: ["url"],
  required: ["url"],
  primary: "url",
  image: null,
  title: "Am Dl",
  kind: "data",
  resp: ["status", "result"]
};

export default {
  name: "am-dl",
  aliases: ["amdl"],
  description: "Am Dl (API tools)",
  example: "am-dl <url>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
