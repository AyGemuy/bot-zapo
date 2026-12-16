// @generated wudysoft-api — /api/tools/db (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/db",
  name: "tools-db",
  params: [],
  required: [],
  primary: null,
  image: null,
  title: "Db",
  kind: "text",
  resp: ["user", "users", "message", "deletedCount"]
};

export default {
  name: "tools-db",
  aliases: ["toolsdb"],
  description: "Db (API tools)",
  example: "tools-db",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
