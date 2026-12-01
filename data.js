// ---- 1. THE PICTURE + SETTINGS ----
const IMAGE_FILE = MAP_IMAGE_DATA;   // picture is stored in image.js
const IMAGE_WIDTH = 510;             // picture size in pixels
const IMAGE_HEIGHT = 444;
const METERS_PER_PIXEL = 250 / 510;  // real width 250 m / picture width
const SHOW_EDGE_LABELS = false;      // true = always show distances


const INTERSECTIONS = [
   ["i1",  312, 40, ],
  ["i2",  311, 92, ],
  ["i3",  236,  92, ],
  ["i4",  202,  92, ],
  ["i5",  178,  92, ],
  ["i6",  131,  92, ],
  ["i7",  88, 92, ],
  ["i8",  88, 149, ],
  ["i9",  88, 209, ],
  ["i10", 88, 264, ],
  ["i11", 88, 318, ],
  ["i12", 88, 344, ],
  ["i13", 88, 384, ],
  ["i14", 139, 209, ],
  ["i14.5", 139, 209, ],
  ["i15", 179, 209, ],
  ["i15.3", 188, 209, ],
  ["i15.5", 210, 208,],
  ["i16", 273, 208, ],
  ["i17", 312, 209, ],
  ["i18", 401, 209, ],
  ["i19", 401, 219, ],
  ["i20", 401, 293, ],
  ["i21", 401, 315, ],
  ["i22", 189, 267, ],
  ["i23", 294, 266, ],
  ["i24", 312, 266, ],
  ["i25", 169, 318, ],
  ["i26", 202, 318, ],
  ["i27", 254, 318, ],
  ["i28", 312, 317, ],
  ["i29", 360, 316, ],
  ["i30", 312, 358, ],
  ["i31", 202, 418, ],
  ["i32", 311, 417, ],
  ["i33", 189, 228, ],
  ["i34", 216, 418, ],
  ["i35", 88, 286, ],
  ["i36", 113, 318, ],
  ["i37", 189, 318, ],
  ["i38", 210, 266, ],
  ["i39", 114, 400, ],
  ["i40", 209, 318, ],
  ["i42", 254, 266, ],
  ["i43", 311, 300, ],
  ["i44", 106, 92, ],
  ["i45", 155, 92, ],
  ["i46", 178, 155, ],
  ["i47", 88, 140, ],
  ["i48", 312, 176, ],
  ["i50", 178, 181, ], 
  ["i51", 88, 110, ],
  ["i52", 88, 400, ],
  ["i53", 202, 401, ],
  ["i54", 167, 401, ],
  ["i55", 88, 257, ],
  ["i56", 162, 92, ],
  ["i57", 156, 318, ],
  ["i58", 298, 418, ],
  ["i59", 256, 418, ],
];


// 3. ROADS: [intersection, intersection, optional distance in meters]

const ROADS = [
  // ROAD EDGES
  ["i52","i39", 25.67], ["i39","i54", 45.23], ["i54","i53", 11.45], ["i53","i31", 19.76], ["i31","i34", 11.8],["i34","i59", 33.26], ["i59","i58", 32.88], ["i58","i32", 18.11], ["i32","i30", 36.53], ["i30","i28", 50.53], ["i28","i29", 38.4], ["i29","i21", 39.81], ["i21","i20", 10.47], ["i20","i19", 58.01], ["i19","i18", 20.57], ["i18","i17", 78.71], ["i17","i48", 29.55], ["i48","i2", 64.83], ["i2","i3", 59.41], ["i3","i4", 26.2], ["i4","i5", 16.85], ["i5","i56", 17.33], ["i56","i45", 3.33], ["i45","i6", 13.32], ["i6","i44", 3.33], ["i44","i7", 18.94], ["i7","i51", 22.18], ["i51","i47", 20.07], ["i47","i8", 7.16], ["i8","i9", 46.2], ["i9","i55", 48.9], ["i55","i10", 16.73], ["i10","i35", 22.36], ["i35","i11", 43.06], ["i11","i12", 13.46], ["i12","i13", 12.49], ["i13","i52", 12.4],
  //vertical (chumms,cict)
   ["i5","i46",55.67],["i46","i50",18.3],["i50","i15",19.75],
  //2nd horizontal row
  ["i9","i14.5",42.96],["i14.5","i15",29.64],["i15","i15.3",2.95],["i15.5","i15.3",21.01],["i15.5","i16",44.5],["i16","i17",32.91],
  //vertical(lib,main building)
  ["i15.3","i33",19.8],["i33","i22",26.01],["i22","i37",22.81],
  //vertical(cbo,gym)
  ["i17","i24",48.04],["i24","i43",25.38],["i43","i28",17.5],
  //3rd horizontal row
  ["i11","i36",25.94],["i36","i57",25.16],["i57","i25",12.74],["i25","i37",13.13],["i37","i26",0],["i26","i40",12.55],["i40","i27",35.74],["i27","i28",48.86],
  //horizontal (cbo,main building)
  ["i22","i38",13.26],["i38","i42",36.98],["i42","i23",29.35],["i23","i24",17.08],
  //vertical(coed,mainbuilding)
  ["i53","i26",64.6],
  //near caf road
  ["i1","i2",44.64],
];


// 4. BUILDINGS : [name, x, y, connects to which intersection, optional distance in meters]

const BUILDINGS = [
  ["CAF",            285, 40, "i1"],
  ["CAF (middle)", 236, 69, "i3"],
  ["CAF (left)", 178, 69, "i5"],
  ["CBA (top)",      131, 86, "i6"],
  ["CICT",           202, 97, "i4"],
  ["CIT (upper)",    84, 149, "i8"],
  ["CHUMMS",         139, 146, "i14"],
  ["Science Lab",    209, 199, "i15.5"],
  ["LAB",            273, 199, "i16"],
  ["CIA",            418, 293, "i20"],
  ["CIT (lower)",    81, 264, "i10"],
  ["LIB",            158, 267, "i22"],
  ["CBO (middle)",   294, 258, "i23"],
  ["GYM",            360, 279, "i29"],
  ["Main building",  255, 313, "i27"],
  ["EDUC (large)",   169, 329, "i25"],
  ["CHS",            322, 358, "i30"],
  ["CHS-ND",         76, 344, "i12"],
  ["INFIR",          76, 383, "i13"],
  ["Unnamed B",      194, 226, "i33"],
  ["CB Building",      95, 286, "i35"],
  ["COED (back left)",      113, 329, "i36"],
  ["Main (front left)", 209, 313, "i40"],
  ["Main (front right)", 303, 300, "i43"],
  ["Main (back left)", 211, 272, "i38"],
  ["Main (back middle)", 254, 272, "i42"],
  ["Main (back right)", 294, 271, "i23"],  // FIX: was i39 (bottom-left corner)
  ["CAF (middle)", 236, 69, "i3"],
  ["CBA (left)", 106, 86, "i44"],
  ["CBA (right)", 155, 86, "i45"],
  ["CICT (back)", 187, 154, "i46"],
  ["CHUMMS (left)", 94, 139, "i47"],
  ["Lab (right)", 304, 176, "i48"],
  ["Dorm (women)", 319, 176, "i48"],
  ["COS (left)", 98, 110, "i51"],
  ["COED (left)", 114, 383, "i39"],
  ["CAF (left)", 178, 69, "i5"],       
  ["COS (back)", 162, 98, "i56"],
  ["CHUMMS (right)", 164, 144, "i46"],
  ["LIB (near cit entrance)", 121, 258, "i55"],
  ["Dance Room", 156, 311, "i57"],
  ["COED (right)", 167, 388, "i54"],
  ["CHS (back)", 360, 328, "i29"],
  ["Gym (left)", 329, 267, "i24"],
  ["CEA (left)", 418, 219, "i19"],
  ["CBO (back)", 303, 216, "i17"],
  ["Science Lab (left)", 186, 181, "i50"]
];

// Below: builds the lists the app uses. You don't need to edit this part.
const nodes = {};    // id -> {x, y}
const places = [];   // {name, nodeId}
const edges = [];    // {a, b, meters}

function addEdge(a, b, meters) {
  if (!meters) {   // no number typed: measure from the picture
    meters = Math.hypot(nodes[a].x - nodes[b].x, nodes[a].y - nodes[b].y) * METERS_PER_PIXEL;
  }
  edges.push({ a, b, meters });
}

INTERSECTIONS.forEach(([id, x, y]) => nodes[id] = { x, y });
ROADS.forEach(([a, b, meters]) => addEdge(a, b, meters));
BUILDINGS.forEach(([name, x, y, link, meters], i) => {
  const id = "b" + (i + 1);
  nodes[id] = { x, y };
  places.push({ name, nodeId: id });
  addEdge(id, link, meters);
});
