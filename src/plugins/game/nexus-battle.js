// @generated wudysoft-api — /api/game/nexus-battle
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/nexus-battle",
  name: "nexus-battle",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Nexus Battle",
  kind: "image",
  resp: ["success", "winner", "total", "image", "data", "error"]
};

export default {
  name: "nexus-battle",
  aliases: ["nexusbattle"],
  description: "Nexus Battle (API game)",
  example: "nexus-battle",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
