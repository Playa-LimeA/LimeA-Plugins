import { Texture } from './vendor/three-town.mjs';

const extension = 'EXT_texture_webp';

const embeddedImageDecoder = {
  // Three's loader uses this flag to pass an embedded buffer directly to parse.
  isKTX2Loader: true,
  parse(bytes, onLoad, onError) {
    const options = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
    createImageBitmap(new Blob([bytes], { type: 'image/webp' }), options).then((bitmap) => {
      const texture = new Texture(bitmap);
      texture.needsUpdate = true;
      onLoad(texture);
    }, onError);
  },
};

export function registerEmbeddedWebP(loader) {
  return loader.register((parser) => ({
    name: extension,
    loadTexture(textureIndex) {
      const source = parser.json.textures[textureIndex].extensions?.[extension]?.source;
      if (source === undefined) return null;
      const image = parser.json.images[source];
      return parser.loadTextureImage(
        textureIndex,
        source,
        image.bufferView === undefined ? parser.textureLoader : embeddedImageDecoder,
      );
    },
  }));
}
