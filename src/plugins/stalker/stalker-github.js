// @generated wudysoft-api — /api/stalker/github (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "stalker/github",
  name: "stalker-github",
  params: ["username"],
  required: ["username"],
  primary: "username",
  image: null,
  title: "Github",
  resp: [
    "success",
    "profile",
    "organizations",
    "contributions",
    "achievements",
    "pinnedRepos",
    "error"
  ]
};

export default {
  name: "stalker-github",
  aliases: ["stalkergithub"],
  description: "Github (API stalker)",
  example: "stalker-github <username>",
  category: "Stalker",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
