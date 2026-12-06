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
const color = d3.scaleSequential([0, 10000], d3.interpolateYlGnBu);
const annees = ["2009", "2011", "2013", "2015", "2017", "2019", "2021"];
let anneeCourante = annees[0];
const tooltip = d3.select("#tooltip");
let geo;

Promise.all([
  d3.csv("SINOE14_TonnageDecheterieParTypeDechet.csv"),
  d3.json("departements-version-simplifiee.geojson")
]).then(([data, geojson]) => {
  geo = geojson;
  const lignes = data.filter(d => d.L_TYP_REG_DECHET === "DEEE");
  const parDeptAnnee = d3.rollup(
    lignes,
    v => d3.sum(v, d => parseFloat(d.TONNAGE_T.replace(",", "."))),
    d => d.C_DEPT,
    d => d.ANNEE
  );
  const toutesValeurs = Array.from(parDeptAnnee.values(), m => Array.from(m.values())).flat();
  color.domain(d3.extent(toutesValeurs));

  geo.features.forEach(f => {
    const m = parDeptAnnee.get(f.properties.code);
    f.properties.valeursParAnnee = m ? Object.fromEntries(m) : {};
  });
  map.selectAll("path")
    .data(geo.features)
    .join("path")
    .attr("d", chemin)
    .attr("stroke", "#fff")
    .on("mouseover", function (event, d) {
      const val = d.properties.valeursParAnnee[anneeCourante];
      tooltip.style("opacity", 1)
        .html("<strong>" + d.properties.nom + "</strong> : " + val + " t");
    })
    .on("mousemove", function (event) {
      tooltip.style("left", (event.pageX + 10) + "px")
        .style("top", (event.pageY - 15) + "px");
    })
    .on("mouseout", function () {
      tooltip.style("opacity", 0);
    });
    drawMap(anneeCourante);
});

function drawMap(annee) {
  anneeCourante = annee;
  if (!geo) return;
  map.selectAll("path")
    .data(geo.features)
    .join("path")
    .transition()
    .duration(400)
    .style("fill", function (d) {
      const val = d.properties.valeursParAnnee[annee];
      return val !== undefined ? color(val) : "#eee";
    });
}

d3.select("#slider").on("input", function () {
  const annee = annees[this.value];
  d3.select("#annee-label").text(annee);
  drawMap(annee);
});