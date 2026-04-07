import Pocketbase from "pocketbase";
const pb = new Pocketbase("http://dev.lifeforge.thecodeblog.net:8090");

await pb
  .collection("users")
  .authWithPassword("melvinchia623600@gmail.com", "MelvinChia@060915");

const allStations = await pb.collection("railway_map_stations").getFullList();
const allLines = await pb.collection("railway_map_lines").getFullList();

const lines = allLines
  .filter((e) => e.type === "MRT")
  .map((e) => ({
    id: e.id,
    stations: allStations.filter((s) =>
      s.codes.some((c) => c.startsWith(e.code.slice(0, 2)))
    ),
  }));

for (const line of lines) {
  for (const station of line.stations) {
    await pb.collection("railway_map_stations").update(station.id, {
      "lines+": line.id,
    });
    console.log(station.name);
  }
}

const LRT_CORRESPONDENCE = {
  "Bukit Panjang Line": ["BP"],
  "Sengkang Line": ["SE", "SW", "ST"],
  "Punggol Line": ["PE", "PW", "PT"],
};

const LRTLines = allLines
  .filter((e) => e.type === "LRT")
  .map((e) => ({
    id: e.id,
    stations: allStations.filter((s) =>
      s.codes.some((c) => LRT_CORRESPONDENCE[e.name].includes(c.slice(0, 2)))
    ),
  }));

for (const line of LRTLines) {
  for (const station of line.stations) {
    await pb.collection("railway_map_stations").update(station.id, {
      "lines+": line.id,
    });
    console.log(station.name);
  }
}
