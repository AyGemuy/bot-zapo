// @generated wudysoft-api — /api/tools/ip-info
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ip-info",
  name: "ip-info",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Ip Info",
  kind: "text",
  resp: ["author", "status", "message", "result"]
};

export default {
  name: "ip-info",
  aliases: ["ipinfo"],
  description: "Ip Info (API tools)",
  example: "ip-info",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
