// @generated wudysoft-api — /api/ai/portraitart (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "ai/portraitart",
  name: "portraitart",
  params: ["action"],
  required: ["action"],
  actions: ["portrait", "enhance", "prompter"],
  primary: null,
  image: null,
  title: "Portraitart"
};

export default {
  name: "portraitart",
  aliases: [],
  description: "Portraitart (API ai)",
  example: "portraitart",
  category: "AI",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
