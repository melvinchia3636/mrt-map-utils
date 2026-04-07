import Pocketbase from "pocketbase";
const pb = new Pocketbase("http://dev.lifeforge.thecodeblog.net:8090");

await pb
  .collection("users")
  .authWithPassword("melvinchia623600@gmail.com", "MelvinChia@060915");

const allStations = await pb.collection("railway_map_stations").getFullList();

/**
 * Finds the middle coordinates (center point) of an array of latitude and longitude pairs
 * @param {Array<{lat: number, lng: number}>} coordinates - Array of objects with lat and lng properties
 * @returns {{lat: number, lng: number}} - The middle coordinates
 */
function findMiddleCoords(coordinates) {
  if (!coordinates || coordinates.length === 0) {
    return null;
  }

  let sumLat = 0;
  let sumLng = 0;
  const count = coordinates.length;

  // Sum up all latitudes and longitudes
  for (const coord of coordinates) {
    sumLat += +coord.lat;
    sumLng += +coord.lng;
  }

  // Calculate the average
  return {
    lat: (sumLat / count).toFixed(7),
    lng: (sumLng / count).toFixed(7),
  };
}

// Extract coordinates from stations data
for (const station of allStations) {
  const finalCoords =
    station.coords.length > 1
      ? findMiddleCoords(
          station.coords.map((coord) => ({ lat: coord[0], lng: coord[1] }))
        )
      : { lat: station.coords[0][0], lng: station.coords[0][1] };

  await pb.collection("railway_map_stations").update(station.id, {
    coords: [finalCoords.lat, finalCoords.lng],
  });
}
