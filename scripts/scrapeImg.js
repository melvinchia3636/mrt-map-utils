import Pocketbase from "pocketbase";
const pb = new Pocketbase("http://dev.lifeforge.thecodeblog.net:8090");

await pb
  .collection("users")
  .authWithPassword("melvinchia623600@gmail.com", "MelvinChia@060915");

const info = await fetch(
  "https://journey.smrt.com.sg/static/journey/js/views/mrt/station_info.json"
).then((res) => res.json());

// const allStations = await pb.collection("railway_map_stations").getFullList();
// for (const station of allStations) {
//   await pb.collection("railway_map_stations").update(station.id, {
//     desc: info[station.name],
//   });
//   console.log(station.name);
// }

const allStationsInfo = await fetch(
  "https://connect.smrt.wwprojects.com/smrt/api/stations/",
  {
    headers: {
      Host: "connect.smrt.wwprojects.com",
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:136.0) Gecko/20100101 Firefox/136.0",
      Accept: "application/json, text/javascript, */*; q=0.01",
      "Accept-Language": "en-US,en;q=0.5",
      "Accept-Encoding": "gzip, deflate, br, zstd",
      Referer: "https://journey.smrt.com.sg/",
      Origin: "https://journey.smrt.com.sg",
      "Sec-GPC": "1",
    },
  }
).then((res) => res.json());

console.log(allStationsInfo);

// const data = await fetch(
//   "https://connect.smrt.wwprojects.com/smrt/api/station_info/?name=Admiralty",
//   {
//     headers: {
//       Host: "connect.smrt.wwprojects.com",
//       "User-Agent":
//         "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:136.0) Gecko/20100101 Firefox/136.0",
//       Accept: "application/json, text/javascript, */*; q=0.01",
//       "Accept-Language": "en-US,en;q=0.5",
//       "Accept-Encoding": "gzip, deflate, br, zstd",
//       Referer: "https://journey.smrt.com.sg/",
//       Origin: "https://journey.smrt.com.sg",
//       "Sec-GPC": "1",
//     },
//   }
// ).then((res) => res.json());
