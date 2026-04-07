const fs = require("fs");
var parseStringPromise = require("xml2js").parseStringPromise;

const ENDPOINT = "https://www.openstreetmap.org/api/0.6";

const linesNodesNum = ["8000298"];

const nodes = await Promise.all(
  linesNodesNum.map(async (node) => {
    const data = await fetch(`${ENDPOINT}/relation/${node}/full`).then((res) =>
      res.text()
    );

    return parseStringPromise(data);
  })
);

const linesNodesTagsAndMembers = nodes
  .map((e) =>
    e.osm.relation.map((e) => ({
      tags: Object.fromEntries(e.tag.map((e) => Object.values(e.$))),
      members: e.member.map((e) => ({
        type: e.$.type,
        ref: e.$.ref,
      })),
    }))
  )
  .map((e) =>
    e.sort((a, b) => b.tags.name.length - a.tags.name.length).slice(0, -1)
  );

const final = {};

for (const line of linesNodesTagsAndMembers) {
  for (const subLine of line) {
    final[subLine.tags.name] = {
      tags: subLine.tags,
      stations: [],
      ways: [],
    };

    for (const member of subLine.members) {
      const raw = fs.existsSync(`./cache/${member.type}_${member.ref}.xml`)
        ? fs.readFileSync(`./cache/${member.type}_${member.ref}.xml`)
        : await fetch(`${ENDPOINT}/${member.type}/${member.ref}`).then(
            async (res) => {
              const text = await res.text();
              fs.writeFileSync(
                `./cache/${member.type}_${member.ref}.xml`,
                text
              );
              return text;
            }
          );

      const parsed = await parseStringPromise(raw);
      const data = parsed.osm[member.type][0];

      if (member.type === "node") {
        const tags = Object.fromEntries(
          data.tag?.map((e) => Object.values(e.$)) ?? []
        );
        const coords = [data.$.lat, data.$.lon];

        final[subLine.tags.name].stations.push({
          tags,
          coords,
        });
      }

      if (member.type === "way") {
        const data = fs.existsSync(`./cache/way_${member.ref}.json`)
          ? JSON.parse(fs.readFileSync(`./cache/way_${member.ref}.json`))
          : await fetch(
              `https://overpass-api.de/api/interpreter?data=[out:json];way(${member.ref});out geom;`
            ).then(async (res) => {
              const json = await res.json();
              fs.writeFileSync(
                `./cache/way_${member.ref}.json`,
                JSON.stringify(json)
              );
              return json;
            });

        const coords = data.elements[0].geometry.map((e) => [e.lat, e.lon]);

        final[subLine.tags.name].ways.push(coords);
      }
    }

    fs.writeFileSync("./final.json", JSON.stringify(final, null, 2));
  }
}
