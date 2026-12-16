// @generated wudysoft-api — /api/nsfw/nude-gals (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "nsfw/nude-gals",
  name: "nude-gals",
  params: ["action"],
  required: ["action"],
  actions: [
    "latest",
    "photoshoot",
    "search",
    "model",
    "archive",
    "videos",
    "models",
    "topten",
    "magazines"
  ],
  primary: null,
  image: null,
  title: "Nude Gals",
  resp: ["status", "action"]
};

export default {
  name: "nude-gals",
  aliases: ["nudegals"],
  description: "Nude Gals (API nsfw)",
  example: "nude-gals",
  category: "NSFW",
  limit: false,
  nsfw: true,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
