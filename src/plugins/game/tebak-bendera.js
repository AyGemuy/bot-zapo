// @generated wudysoft-api — /api/game/tebak-bendera
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/tebak-bendera",
  name: "tebak-bendera",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Tebak Bendera",
  kind: "image",
  resp: ["status", "creator", "question", "answer", "image", "hint", "details", "error"]
};

export default {
  name: "tebak-bendera",
  aliases: ["tebakbendera"],
  description: "Tebak Bendera (API game)",
  example: "tebak-bendera",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
