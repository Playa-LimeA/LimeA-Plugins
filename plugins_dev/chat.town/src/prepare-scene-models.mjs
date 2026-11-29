import { extname, resolve } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup,
  flatten,
  instance,
  join,
  meshopt,
  palette,
  prune,
  sparse,
  textureCompress,
  weld,
} from '@gltf-transform/functions';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import sharp from 'sharp';

const paletteTextures = /^Palette(?:BaseColor|Emissive|MetallicRoughness)(?:\.png)?$/;

export async function prepareSceneModel(input, output, { textureSize = 768 } = {}) {
  if (resolve(input) === resolve(output) || extname(output).toLowerCase() !== '.glb') {
    throw new Error('Write the optimised scene to a separate GLB file');
  }
  if (!Number.isSafeInteger(textureSize) || textureSize < 1) {
    throw new Error('Texture size must be a positive integer');
  }

  await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  });
  const model = await io.read(input);

  // Add route markers to the output after these static-geometry transforms.
  await model.transform(
    dedup(),
    instance(),
    palette(),
    flatten(),
    join(),
    weld(),
    prune(),
    sparse(),
    textureCompress({
      encoder: sharp,
      targetFormat: 'webp',
      pattern: paletteTextures,
      lossless: true,
    }),
    textureCompress({
      encoder: sharp,
      targetFormat: 'webp',
      formats: /^image\/(?:png|jpeg)$/,
      resize: [textureSize, textureSize],
    }),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  );

  if (model.getRoot().listTextures().some((texture) => texture.getMimeType() !== 'image/webp')) {
    throw new Error(`Expected WebP images in ${input}`);
  }
  await io.write(output, model);
}
