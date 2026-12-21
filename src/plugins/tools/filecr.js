// @generated wudysoft-api — /api/apps/filecr (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"apps/filecr","name":"filecr","params":["action"],"required":["action"],"actions":["home","search","detail","download"],"options":{"action":["home","search","detail","download"]},"primary":null,"image":null,"title":"Filecr","resp":["action"]};

export default {
  name: "filecr",
  aliases: [],
  description: "Filecr (API apps)",
  example: "filecr",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
