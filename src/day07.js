import {fetchInputData, findInGrid, keyCount} from "./libraries.js";
import nerdamer from "nerdamer";

const year = 2026
const day = 7;

let file = "";

const isBrowser = () => typeof window !== `undefined`
const isNode = !isBrowser()

if (isNode) {
    file = fetchInputData(year, day);
} else {
    const sync_fetch = require('sync-fetch')
    file = sync_fetch(`data/day_${day}.txt`).text();
}

///////////////////////////////////////////////////
// START HERE
///////////////////////////////////////////////////

let insructions = {}
let map = file.trim().split("\n").map(item => {
    let line = item.trim().split(" is ")
    if (!insructions.hasOwnProperty(line[0])) {
        insructions[line[0]] = []
    }
    insructions[line[0]].push(line[1])
    let r = /(\w+) is ([^ ]+) from (\w+)/
    let match = item.match(r)
    if (match != null) {
        let coord = match[2].split(",")
        let x = parseInt(coord[0]) * -1
        let y = parseInt(coord[1]) * -1
        let target = match[3];
        if (!insructions.hasOwnProperty(target)) {
            insructions[target] = []
        }
        let items = "" + x + "," + y + " from " + match[1];
        insructions[target].push(items)
    }
    r = /(\w+) is between (\w+) and (\w+)/
    match = item.match(r)
    if (match != null) {
        let a = match[2];
        if (!insructions.hasOwnProperty(a)) {
            insructions[a] = []
        }

        let x = match[1];
        if (!insructions.hasOwnProperty(x)) {
            insructions[x] = []
        }

        let b = match[3];
        if (!insructions.hasOwnProperty(b)) {
            insructions[b] = []
        }


        let fromA = "continue " + x + " starting " + a
        let fromB = "continue " + x + " starting " + b

        insructions[b].push(fromA)
        insructions[a].push(fromB)
    }

})

let coords = {}

function placeItems() {
    let changed = true
    while (changed) {
        changed = false
        for (const item of Object.keys(insructions)) {
            // Already placed
            if (coords.hasOwnProperty(item)) {
                continue
            }
            let where = insructions[item]
            for (const loc of where) {
                let instruction = loc.split(" ")
                if (instruction[0] == "at") {
                    let coord = instruction[1].split(",")
                    let x = parseInt(coord[0])
                    let y = parseInt(coord[1])
                    let ret = {"x": x, "y": y};
                    coords[item] = ret
                    changed = true
                    break
                }
                if (instruction[1] == "from") {
                    let target = instruction[2];
                    if (!coords.hasOwnProperty(target)) {
                        continue
                    }
                    let there = coords[target]

                    let coord = instruction[0].split(",")
                    let x = parseInt(coord[0])
                    let y = parseInt(coord[1])
                    let ret = {"x": x + there.x, "y": y + there.y};
                    coords[item] = ret
                    changed = true
                    break
                }
                if (instruction[0] == "between") {
                    let a = instruction[3];
                    if (!coords.hasOwnProperty(a)) {
                        continue
                    }
                    let there = coords[a]

                    let b = instruction[1];
                    if (!coords.hasOwnProperty(b)) {
                        continue
                    }
                    let yonder = coords[b]

                    let x = (there.x + yonder.x) / 2
                    let y = (there.y + yonder.y) / 2
                    let ret = {"x": x, "y": y};
                    coords[item] = ret
                    changed = true
                    break
                }
                if (instruction[0] == "continue") {
                    let a = instruction[3];
                    if (!coords.hasOwnProperty(a)) {
                        continue
                    }
                    let locationA = coords[a]

                    let x = instruction[1];
                    if (!coords.hasOwnProperty(x)) {
                        continue
                    }
                    let locationX = coords[x]

                    let bx = 2 * locationX.x - locationA.x

                    let by = 2 * locationX.y - locationA.y
                    let ret = {"x": bx, "y": by};
                    coords[item] = ret
                    changed = true
                    break
                }
            }
        }
    }
}

placeItems()

let un=Object.keys(insructions).filter(x => !coords.hasOwnProperty(x))
let kn=Object.keys(insructions).filter(x => coords.hasOwnProperty(x))

console.log("Shovel is at " + JSON.stringify(coords["SHOVEL"]))

let spaceX=[]
let spaceY=[]

for (const known of kn) {
    let equX = ""+known+"_x="+coords[known].x;
    let equY = ""+known+"_y="+coords[known].y;
    spaceX.push(equX)
    spaceY.push(equY)
}

for (const unknown of un) {
    let opts = insructions[unknown]
    for (const inst of opts) {
        let instruction = inst.split(" ")
        if (instruction[0] == "at") {
            let coord = instruction[1].split(",")
            let x = parseInt(coord[0])
            let y = parseInt(coord[1])
            let equX = "" + unknown + "_x = " + x
            let equY = "" + unknown + "_y = " + y
            spaceX.push(equX)
            spaceY.push(equY)
        }
        if (instruction[1] == "from") {
            let target = instruction[2];
            let coord = instruction[0].split(",")
            let x = parseInt(coord[0])
            let y = parseInt(coord[1])
            let equX = "" + unknown + "_x = " + target + "_x + (" + (x) + ")";
            let equY = "" + unknown + "_y = " + target + "_y + (" + (y) + ")";
            spaceX.push(equX)
            spaceY.push(equY)
        }
        if (instruction[0] == "between") {
            let a = instruction[3];
            let b = instruction[1];
            let equX = "" + unknown + "_x = (" + a + "_x + " + b + "_x) / 2";
            let equY = "" + unknown + "_y = (" + a + "_y + " + b + "_y) / 2";
            spaceX.push(equX)
            spaceY.push(equY)
        }
        if (instruction[0] == "continue") {
            let a = instruction[3];
            let x = instruction[1];
            // let bx = 2 * locationX.x - locationA.x
            // let by = 2 * locationX.y - locationA.y
            let equX = "" + unknown + "_x = 2 * " + x + "_x - " + a + "_x";
            let equY = "" + unknown + "_y = 2 * " + x + "_y - " + a + "_y";
            spaceX.push(equX)
            spaceY.push(equY)
        }
    }
}
const resultX = nerdamer.solveSystem(spaceX);
const resultY = nerdamer.solveSystem(spaceY);
let x_x=resultX.elements[0].get("X_x");
let x_y=resultY.elements[0].get("X_y");
console.log("X is at " + x_x + "," + x_y)
