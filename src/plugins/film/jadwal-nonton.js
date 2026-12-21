// @generated wudysoft-api — /api/film/jadwal-nonton
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"film/jadwal-nonton","name":"jadwal-nonton","params":["location","theater","detail"],"required":[],"primary":null,"image":null,"title":"Jadwal Nonton","kind":"image","resp":["message","usage","example","nextUsage","availableLocations","availableTheaters","title","address","image","mapUrl","dates","movies"]};

export default {
  name: "jadwal-nonton",
  aliases: ["jadwalnonton"],
  description: "Jadwal Nonton (API film)",
  example: "jadwal-nonton",
  category: "Film",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
