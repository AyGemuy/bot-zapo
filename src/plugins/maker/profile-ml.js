// @generated wudysoft-api — /api/maker/profile/ml
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"maker/profile/ml","name":"profile-ml","params":[],"required":[],"primary":null,"image":null,"title":"Profile Ml","kind":"image"};

export default {
  name: "profile-ml",
  aliases: ["profileml"],
  description: "Profile Ml (API maker)",
  example: "profile-ml",
  category: "Maker",
  limit: true,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
