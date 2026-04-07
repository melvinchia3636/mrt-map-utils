import Pocketbase from "pocketbase";
const pb = new Pocketbase("http://dev.lifeforge.thecodeblog.net:8090");

await pb
  .collection("users")
  .authWithPassword("melvinchia623600@gmail.com", "MelvinChia@060915");

function dijkstraWithTransfers(graph, lines, start, end) {
  let distances = {};
  let prev = {};
  let unvisited = new Set(Object.keys(graph));

  for (let node of unvisited) {
    distances[node] = Infinity;
    prev[node] = null;
  }
  distances[start] = 0;

  while (unvisited.size > 0) {
    let minNode = [...unvisited].reduce((a, b) =>
      distances[a] < distances[b] ? a : b
    );

    if (minNode === end) break;
    unvisited.delete(minNode);

    for (let neighbor in graph[minNode]) {
      let newDist = distances[minNode] + graph[minNode][neighbor];

      // 🚀 检查是否需要换乘（前一站、当前站、下一站）
      let prevStation = prev[minNode]; // 前一站
      let nextStation = neighbor; // 下一站

      if (prevStation && nextStation) {
        let prevLines = lines[prevStation] || [];
        let currLines = lines[minNode] || [];
        let nextLines = lines[nextStation] || [];

        let sameLine = currLines.some(
          (line) => prevLines.includes(line) && nextLines.includes(line)
        );

        if (!sameLine) {
          newDist += ["Newton", "Tampanies"].includes(minNode) ? 10 : 5;
        }
      }

      if (newDist < distances[neighbor]) {
        distances[neighbor] = newDist;
        prev[neighbor] = minNode;
      }
    }
  }

  let path = [];
  let temp = end;
  while (temp) {
    path.unshift(temp);
    temp = prev[temp];
  }
  return path.length > 1 ? path : null;
}

const allStations = await pb.collection("railway_map_stations").getFullList();

const graphWithWeight = allStations.reduce((acc, station) => {
  if (!station.distances) return acc;
  acc[station.name] = Object.fromEntries(
    Object.entries(station.distances).map(([name, distance]) => [
      name,
      distance,
    ])
  );
  return acc;
}, {});

const lines = allStations.reduce((acc, station) => {
  acc[station.name] = station.lines ?? [];
  return acc;
}, {});

const start = "Kranji";
const end = "Bugis";

const path = dijkstraWithTransfers(graphWithWeight, lines, start, end);

if (path) {
  console.log("Shortest path:", path);
  const totalDistance = path.reduce((acc, station, i) => {
    if (i === 0) return acc;
    return acc + graphWithWeight[station][path[i - 1]];
  }, 0);
  console.log("Total distance:", totalDistance);
}
