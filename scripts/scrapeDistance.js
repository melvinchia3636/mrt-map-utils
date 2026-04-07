import { JSDOM } from "jsdom";
import Pocketbase from "pocketbase";
const pb = new Pocketbase("http://dev.lifeforge.thecodeblog.net:8090");

await pb
  .collection("users")
  .authWithPassword("melvinchia623600@gmail.com", "MelvinChia@060915");

const data = await fetch(
  "https://sgwiki.com/wiki/List_of_Distance_between_Stations"
).then((res) => res.text());

const dom = new JSDOM(data);
const document = dom.window.document;

const final = Array.from(document.querySelectorAll("table tr"))
  .slice(1)
  .map((e) => Array.from(e.querySelectorAll("td")))
  .map(([pair, line, distance]) => ({
    pair: Array.from(
      pair.querySelectorAll("span[style^='margin-left']") ?? []
    ).map((s) => s.textContent),
    line: line.textContent,
    distance: distance.textContent,
  }))
  .filter((e) => !e.line.includes("LRT"));

for (const { pair, line, distance } of final) {
  const start = await pb
    .collection("railway_map_stations")
    .getFirstListItem(`name = "${pair[0]}"`);
  const end = await pb
    .collection("railway_map_stations")
    .getFirstListItem(`name = "${pair[1]}"`);

  const originalStartDistances = start.distances ?? {};
  originalStartDistances[pair[1]] = parseFloat(distance);
  const originalEndDistances = end.distances ?? {};
  originalEndDistances[pair[0]] = parseFloat(distance);

  await pb.collection("railway_map_stations").update(start.id, {
    distances: originalStartDistances,
  });
  await pb.collection("railway_map_stations").update(end.id, {
    distances: originalEndDistances,
  });

  console.log("Updated:", pair);
}
