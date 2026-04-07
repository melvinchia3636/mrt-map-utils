import Pocketbase from "pocketbase";
import fs from "fs";

const COLOR = {
  "East-West Line": "#009645",
  "North-South Line": "#df2827",
  "North-East Line": "#9900ab",
  "Circle Line": "#fa9e0d",
  "Downtown Line": "#0055b8",
  "Thomson-East Coast Line": "#9d5918",
  "Bukit Panjang Line": "#708270",
  "Punggol Line": "#708270",
  "Sengkang Line": "#708270",
  "Jurong Regional Line": "#0099aa",
  "Cross Island Line": "#97c616",
};

const pb = new Pocketbase("http://dev.lifeforge.thecodeblog.net:8090");

await pb
  .collection("users")
  .authWithPassword("melvinchia623600@gmail.com", "MelvinChia@060915");

const data = JSON.parse(fs.readFileSync("./final.json", "utf-8"));

for (const [line, color] of Object.entries(COLOR)) {
  // const coords = Object.entries(data)
  //   .filter(([key]) => key.includes(line))
  //   .map(([_, value]) => value.ways)
  //   .flat();

  // const type = Object.entries(data)
  //   .filter(([key]) => key.includes(line))
  //   .map(([key]) => key.split(" ")[0])[0];

  // await pb.collection("railway_map_lines").create({
  //   name: line,
  //   color,
  //   ways: coords,
  //   country: "SG",
  //   type,
  // });

  const stations = Object.entries(data)
    .filter(([key]) => key.includes(line))
    .map(([_, value]) => value.stations)
    .flat()
    .filter((e) => e.tags?.name);

  for (const station of stations) {
    const existedData = await pb
      .collection("railway_map_stations")
      .getFirstListItem(`name = "${station.tags.name}"`)
      .catch(() => null);

    const codes = station.tags.ref ? station.tags.ref.split(";") : [];

    if (existedData) {
      await pb.collection("railway_map_stations").update(existedData.id, {
        ...station,
        coords: existedData.coords.some(
          (e) => e[0] === station.coords[0] && e[1] === station.coords[1]
        )
          ? existedData.coords
          : [...existedData.coords, station.coords],
        codes: [...new Set([...existedData.codes, ...codes])],
      });
    } else {
      await pb.collection("railway_map_stations").create({
        name: station.tags.name,
        coords: [station.coords],
        codes,
      });
    }
  }
}
