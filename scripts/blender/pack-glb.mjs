// Quantizes everything but POSITION (quantized positions would move the pivots the scene animates around).
// Run from a folder with @gltf-transform/{core,functions,extensions} installed: node pack-glb.mjs raw.glb paper-plan.glb
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { quantize, weld } from '@gltf-transform/functions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS); const d = await io.read(process.argv[2]);
await d.transform(quantize({ pattern: /^(NORMAL|COLOR|TEXCOORD|WEIGHTS|JOINTS)/ })); await io.write(process.argv[3], d);
