// @generated wudysoft-api — /api/tools/jarak (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {
  id: "tools/jarak",
  name: "jarak",
  versions: [1, 2, 3, 4],
  params: ["from", "to"],
  required: ["from", "to"],
  primary: "from",
  image: null,
  title: "Jarak",
  kind: "image",
  resp: [
    "detail",
    "rute",
    "img",
    "asal",
    "tujuan",
    "estimasi_biaya_bbm",
    "arah_penunjuk_jalan",
    "peta_statis",
    "route",
    "airline",
    "driving",
    "extended"
  ]
};

export default {
  name: "jarak",
  aliases: [],
  description: "Jarak (API tools) · 4 versi",
  example: "jarak <from> --v 4",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
