import * as d3 from "d3";
import { useEffect, useRef, useState } from "react";
import { STATIONS } from "../data/stations";
import { LINE_PATHS } from "../data/linePaths";

const roundedPolygon = (points, radius) => {
  const qb = [];
  for (let index = 0; index < points.length; index++) {
    const first = points[index];
    const second = points[(index + 1) % points.length];
    const distance = Math.hypot(first.x - second.x, first.y - second.y);
    const ratio = radius / distance;
    const dx = (second.x - first.x) * ratio;
    const dy = (second.y - first.y) * ratio;
    qb.push({ x: first.x + dx, y: first.y + dy });
    qb.push({ x: second.x - dx, y: second.y - dy });
  }

  let path = `M ${qb[0].x}, ${qb[0].y} L ${qb[1].x}, ${qb[1].y}`;
  for (let index = 1; index < points.length; index++) {
    path += ` Q ${points[index].x},${points[index].y} ${qb[index * 2].x}, ${
      qb[index * 2].y
    }`;
    path += ` L ${qb[index * 2 + 1].x}, ${qb[index * 2 + 1].y}`;
  }
  path += ` Q ${points[0].x},${points[0].y} ${qb[0].x}, ${qb[0].y} Z`;
  return path;
};

const D3MRTMap = () => {
  const ref = useRef();
  const gRef = useRef();
  const [mrtStations, setMrtStations] = useState(STATIONS);
  const [mrtLines, setMrtLines] = useState(
    localStorage.getItem("mrtLines")
      ? JSON.parse(localStorage.getItem("mrtLines"))
      : LINE_PATHS
  );

  // 1. 只在mount时绑定zoom与click
  useEffect(() => {
    const svg = d3.select(ref.current);
    const g = d3.select(gRef.current);

    // d3.zoom只初始化一次
    svg.call(
      d3
        .zoom()
        .scaleExtent([0.4, 4])
        .on("zoom", (event) => {
          g.attr("transform", event.transform);
        })
    );

    // 只注册一次 click 事件（只会append新的点）
    svg.on("click", function (event) {
      if (event.defaultPrevented) return;
      const [x, y] = d3.pointer(event, g.node());
      setMrtLines((prevLines) => [
        ...prevLines.slice(0, prevLines.length - 1),
        {
          ...prevLines[prevLines.length - 1],
          path: [...prevLines[prevLines.length - 1].path, [x, y]],
        },
      ]);
    });
  }, []);

  // 2. 地铁线路和站点响应数据变化，只负责渲染
  useEffect(() => {
    const g = d3.select(gRef.current);
    g.selectAll("*").remove();

    // 你的绘图逻辑都放到 <g> 里
    g.append("svg:image")
      .attr("xlink:href", "https://i.redd.it/7n7scwq1dhrc1.png")
      .attr("width", "150%")
      .attr("preserveAspectRatio", "xMidYMid meet");

    // 画线路
    for (const line of mrtLines) {
      if (line.path.length === 0) continue;
      const path = roundedPolygon(
        line.path.map((p) => ({ x: p[0], y: p[1] })),
        5
      );
      g.append("path")
        .attr("d", path)
        .attr("fill", "none")
        .attr("stroke", line.color)
        .attr("stroke-width", 5)
        .attr("stroke-linecap", "round");
    }
    // 画站点
    for (const station of mrtStations) {
      if (station.type === "interchange") {
        g.append("rect")
          .attr("x", station.x - 10)
          .attr("y", station.y - 10)
          .attr("width", 20)
          .attr("height", 20 * station.width)
          .attr("fill", "white")
          .attr("stroke", "black")
          .attr("stroke-width", 3)
          .attr("rx", 10)
          .attr("ry", 10)
          .attr(
            "transform",
            `rotate(${station.rotate}, ${station.x}, ${station.y})`
          );
      } else if (station.type === "station") {
        g.append("circle")
          .attr("cx", station.x)
          .attr("cy", station.y)
          .attr("r", 8)
          .attr("fill", "white")
          .attr("stroke", "black")
          .attr("stroke-width", 2)
          .attr("onclick", `alert('${station.name}')`);
      }
      g.append("text")
        .attr("x", station.x + (station.textOffsetX || 0))
        .attr("y", station.y + (station.textOffsetY || 0))
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("font-size", 10)
        .attr("font-family", "LTAIdentity-Medium")
        .attr("white-space", "pre")
        .attr("style", "line-height: 1.2")
        .text(station.name);
    }
  }, [mrtLines, mrtStations]);

  return (
    <div className="w-full h-dvh flex bg-zinc-50 gap-6 p-12 relative isolate">
      <div className="w-1/3 border border-zinc-200 h-full rounded-lg shadow-md bg-white"></div>
      <div className="w-2/3 h-full border border-zinc-200 rounded-lg shadow-md bg-white overflow-hidden">
        <svg
          ref={ref}
          width="100%"
          height="100%"
          style={{ touchAction: "none", background: "#fff" }}
        >
          <g ref={gRef}></g>
        </svg>
      </div>
    </div>
  );
};

export default D3MRTMap;
