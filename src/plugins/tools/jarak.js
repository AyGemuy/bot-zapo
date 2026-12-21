// @generated wudysoft-api — /api/tools/jarak (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/jarak","name":"jarak","versions":[1,2,3,4],"v":{"1":{"params":["from","to"],"required":["from","to"],"kind":"image","resp":["detail","rute","img"]},"2":{"params":["from","to"],"required":["from","to"],"resp":["detail","asal","tujuan","estimasi_biaya_bbm","arah_penunjuk_jalan","peta_statis","rute"]},"3":{"params":["from","to"],"required":["from","to"],"resp":["detail","asal","tujuan","estimasi_biaya_bbm","arah_penunjuk_jalan","peta_statis","rute"]},"4":{"params":["from","to"],"required":["from","to"],"resp":["route","airline","driving","extended"]}},"params":["from","to"],"required":["from","to"],"primary":"from","image":null,"title":"Jarak","resp":["route","airline","driving","extended"]};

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
