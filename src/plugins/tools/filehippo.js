// @generated wudysoft-api — /api/apps/file-hippo (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/file-hippo","name":"filehippo","params":["action","query"],"required":[],"primary":"query","image":null,"title":"File Hippo"};

export default {
  name: "filehippo",
  aliases: ["file-hippo"],
  description: "File Hippo (API apps)",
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
