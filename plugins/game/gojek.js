// @generated wudysoft-api — /api/game/gojek (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "game/gojek",
  name: "gojek",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Gojek",
  resp: ["s", "uid", "area", "msg", "dr", "loc", "tm", "trip", "map", "state", "detail", "finish"]
};

export default {
  name: "gojek",
  aliases: [],
  description: "Gojek (API game)",
  example: "gojek",
  category: "Game",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
