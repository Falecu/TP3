const width = 900;
const height = 800;
const carte = d3.select("#chart")
  .append("svg")
  .attr("width", width)
  .attr("height", height);
const proj = d3.geoConicConformal()
  .center([2.454071, 46.279229])
  .scale(2800)
  .translate([width / 2, height / 2]);
const chemin = d3.geoPath().projection(proj);

d3.json("departements-version-simplifiee.geojson").then((geo) => {
  console.log(geo.features.length);
  carte.selectAll("path")
    .data(geo.features)
    .join("path")
    .attr("d", chemin)
    .attr("fill", "#ddd")
    .attr("stroke", "#fff");
});