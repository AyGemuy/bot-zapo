// @generated wudysoft-api — /api/stalker/game
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "stalker/game",
  name: "stalker-game",
  params: ["provider", "userId", "zoneId"],
  required: ["provider"],
  primary: "provider",
  image: null,
  title: "Game",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "stalker-game",
  aliases: ["stalkergame"],
  description: "Game (API stalker)",
  example: "stalker-game <provider>",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
