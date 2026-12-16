// @generated wudysoft-api — /api/apps/filehippo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "apps/filehippo",
  name: "filehippo",
  params: ["action", "query"],
  required: [],
  primary: "query",
  image: null,
  title: "Filehippo"
};

export default {
  name: "filehippo",
  aliases: [],
  description: "Filehippo (API apps)",
  example: "filehippo <query>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
