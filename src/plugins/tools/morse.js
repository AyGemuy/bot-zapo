// @generated wudysoft-api — /api/tools/morse
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/morse",
  name: "morse",
  params: ["action", "text", "speed", "tone"],
  required: ["text"],
  actions: ["enc", "dec", "sound"],
  primary: "text",
  image: null,
  title: "Morse",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "morse",
  aliases: [],
  description: "Morse (API tools)",
  example: "morse <text>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
