// @generated wudysoft-api — /api/tools/run (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/run",
  name: "run",
  params: ["lang", "code", "stdin"],
  required: [],
  method: "post",
  primary: "code",
  image: null,
  title: "Run",
  resp: ["ok", "compiler", "status", "signal", "stdout", "stderr"]
};

export default {
  name: "run",
  aliases: [],
  description: "Run (API tools)",
  example: "run <code>",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
