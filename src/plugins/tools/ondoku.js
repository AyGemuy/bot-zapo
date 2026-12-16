// @generated wudysoft-api — /api/tools/ondoku
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/ondoku",
  name: "ondoku",
  params: ["type", "text", "imageUrl", "voiceId", "speed", "pitch"],
  required: ["type"],
  primary: "type",
  image: "imageUrl",
  title: "Ondoku",
  kind: "data",
  resp: ["success", "data"]
};

export default {
  name: "ondoku",
  aliases: [],
  description: "Ondoku (API tools)",
  example: "ondoku <type>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
