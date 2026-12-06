const width = 900;
const height = 800;
const map = d3.select("#chart")
  .append("svg")
  .attr("width", width)
  .attr("height", height);
const proj = d3.geoConicConformal()
  .center([2.454071, 46.279229])
  .scale(2800)
  .translate([width / 2, height / 2]);
const chemin = d3.geoPath().projection(proj);
const color = d3.scaleSequential(d3.interpolateYlGnBu);

const tooltip = d3.select("body")
  .append("div")
  .style("position", "absolute")
  .style("opacity", 0)
  .style("background", "#fff")
  .style("padding", "6px 10px")
  .style("border", "1px solid #ccc")
  .style("border-radius", "4px")
  .style("pointer-events", "none");

Promise.all([
  d3.csv("SINOE14_TonnageDecheterieParTypeDechet.csv"),
  d3.json("departements-version-simplifiee.geojson")
]).then(([data, geo]) => {
  const lignes = data.filter(d => d.L_TYP_REG_DECHET === "DEEE" && d.ANNEE === "2011");
  const total = d3.rollup(
    lignes,
    v => d3.sum(v, d => {
      const val = parseFloat(d.TONNAGE_T?.replace(",", "."));
      return Number.isNaN(val) ? 0 : val;
    }),
    d => d.C_DEPT
  );

  color.domain(d3.extent(Array.from(total.values())));

  geo.features.forEach(f => {
    f.properties.value = total.get(f.properties.code);
  });

  map.selectAll("path")
    .data(geo.features)
    .join("path")
    .attr("d", chemin)
    .attr("stroke", "#fff")
    .attr("fill", d => d.properties.value === undefined ? "#ccc" : color(d.properties.value))
    .on("mouseover", function(event, d) {
      const affichageTonnage = d.properties.value !== undefined ? d.properties.value + " t" : "Donnée indisponible";
      tooltip.style("opacity", 1)
             .html("<strong>" + d.properties.nom + "</strong> : " + affichageTonnage);
    })
    .on("mousemove", function(event) {
      tooltip.style("left", (event.pageX + 10) + "px")
             .style("top", (event.pageY - 15) + "px");
    })
    .on("mouseout", function() {
      tooltip.style("opacity", 0);
    });
});