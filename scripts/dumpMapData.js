import { STATIONS } from "../data/stations";
import Pocketbase from "pocketbase";
const pb = new Pocketbase("http://dev.lifeforge.thecodeblog.net:8090");

await pb
  .collection("users")
  .authWithPassword("melvinchia623600@gmail.com", "MelvinChia@060915");

// const allLines = await pb.collection("railway_map_lines").getFullList();
// for (const line of allLines) {
//   await pb.collection("railway_map_lines").update(line.id, {
//     map_paths: LINE_PATHS.filter((e) => e.name === line.name).map(
//       (e) => e.path
//     ),
//   });
// }

const allStations = await pb.collection("railway_map_stations").getFullList();
for (const station of allStations) {
  const stationData = STATIONS.find(
    (e) => e.name.replace("\n", " ") === station.name
  );
  if (stationData) {
    await pb.collection("railway_map_stations").update(station.id, {
      type: stationData.type,
      map_data: {
        text: stationData.name,
        x: stationData.x,
        y: stationData.y,
        rotate: stationData.rotate,
        width: stationData.width,
        textOffsetX: stationData.textOffsetX,
        textOffsetY: stationData.textOffsetY,
      },
    });
  }
}
