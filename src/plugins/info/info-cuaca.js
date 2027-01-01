// @generated wudysoft-api — /api/info/cuaca
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"info/cuaca","name":"info-cuaca","versions":[1,2,3,4,5],"params":["q","kota","query","language","tempUnit","lat","lon"],"required":[],"primary":"query","image":null,"title":"Cuaca","kind":"data","resp":["location","forecast","forecastData","result","error","lat","lon","timeZoneDB","openMeteoForecast","weatherAPIForecast","weatherAPIAstronomy","weatherAPIAlerts"]};

export default {
  name: "info-cuaca",
  aliases: [],
  description: "Cuaca (API info) · 5 versi",
  example: "info-cuaca <query> --v 5",
  category: "Info",
  limit: false,
  nsfw: false,
  cooldown: 5,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
