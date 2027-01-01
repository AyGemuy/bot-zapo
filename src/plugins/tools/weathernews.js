// @generated wudysoft-api — /api/tools/weathernews (bentuk hasil belum dikenali: dirender otomatis)
import { callApi } from "@/api/wudysoft.js";

const API = {"id":"tools/weathernews","name":"weathernews","params":["action","lat","lon"],"required":["action"],"actions":["pinpoint","japan_forecast","live","five_minute","search_location","reverse_location","warnings","warning_cities","active_warnings","warning_history","earthquake_jp","earthquake_world","cyclones","tsunami","volcano","overlay_modes","rain_regions","rain_catalog","rain_snow_catalog","satellite_catalog","satellite_point","snow_depth_catalog","thunder_catalog","warning_map_catalog","warning_countries","thunder_points_jp","tile_url","precip_point","basemap_style","livecam_list","livecam_detail","news_topics","tab_menu","feature_flags","app_config","regional_video"],"options":{"action":["pinpoint","japan_forecast","live","five_minute","search_location","reverse_location","warnings","warning_cities","active_warnings","warning_history","earthquake_jp","earthquake_world","cyclones","tsunami","volcano","overlay_modes","rain_regions","rain_catalog","rain_snow_catalog","satellite_catalog","satellite_point","snow_depth_catalog","thunder_catalog","warning_map_catalog","warning_countries","thunder_points_jp","tile_url","precip_point","basemap_style","livecam_list","livecam_detail","news_topics","tab_menu","feature_flags","app_config","regional_video"]},"primary":null,"image":null,"title":"Weathernews","resp":["action"]};

export default {
  name: "weathernews",
  aliases: [],
  description: "Weathernews (API tools)",
  example: "weathernews",
  category: "Tools",
  limit: false,
  nsfw: false,
  cooldown: 5,
  hidden: true,
  async execute({ ctx }) {
    return callApi(ctx, API);
  }
};
