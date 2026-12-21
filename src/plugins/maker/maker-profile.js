// @generated wudysoft-api — /api/maker/profile
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/profile","name":"maker-profile","versions":[1],"v":{"1":{"params":[],"required":[],"kind":"image"}},"params":[],"required":[],"primary":null,"image":null,"title":"Profile","kind":"image"};

export default {
  name: "maker-profile",
  aliases: ["makerprofile"],
  description: "Profile (API maker) · 1 versi",
  example: "maker-profile --v 1",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
