// @generated wudysoft-api — /api/ai/txt2img/animagine
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/txt2img/animagine",
  name: "txt2img-animagine",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Txt2img Animagine",
  kind: "data",
  resp: ["result"]
};

export default {
  name: "txt2img-animagine",
  aliases: ["txt2imganimagine"],
  description: "Txt2img Animagine (API ai)",
  example: "txt2img-animagine",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
