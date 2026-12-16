// @generated wudysoft-api — /api/maker/snippet (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "maker/snippet",
  name: "maker-snippet",
  versions: [1, 2, 3, 4, 5],
  params: [
    "code",
    "title",
    "theme",
    "language",
    "darkMode",
    "background",
    "colors",
    "font",
    "lang",
    "bg"
  ],
  required: [],
  primary: "title",
  image: null,
  title: "Snippet"
};

export default {
  name: "maker-snippet",
  aliases: ["makersnippet"],
  description: "Snippet (API maker) · 5 versi",
  example: "maker-snippet <title> --v 5",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
