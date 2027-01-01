import { Level } from "../../level.js";
import { Random } from "../../util/random.js";
import { mat4, vec3 } from "gl-matrix";

console.log('tstsssss')

Level.SetChar("#", { id: Random(), type: "cube", color: vec3.fromValues(0.5, 0.5, 0.5) });
Level.SetChar("=", { id: Random(), type: "cube", color: vec3.fromValues(0.2, 0.7, 0.8) });

Level.SetData(`#


                                        ##
                                    ######
    ============================================================
`);