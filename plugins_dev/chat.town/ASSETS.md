# 陪伴小镇素材说明

- 安装包 `assets/` 内的二十六个模型用于陪伴小镇，包括原有住宅与公共地点、扩展商业和文娱场所、四段连接街景与河岸场景。各模型独立加载，模型和原始贴图的独立复用遵循素材权利人的授权。
- 谷子店的海报、徽章与色纸使用用户提供的插画，裁剪后的贴图随谷子店整景分发。原图、模型工程和独立素材包在本地资产库归档。
- 游乐园以用户提供的场景初稿为基础。游乐器材使用 [Grab3D 游乐园套件](https://grab3d.com/kits/cozy-amusement-park/)，部分绿化使用 [Quaternius 自然素材](https://quaternius.com/packs/ultimatestylizednature.html)，街具使用 [GamePip 街道套件](https://gamepip.itch.io/low-poly-street-city-props-pack-30-assets-free-cc0)，各作者均标明采用 CC0 1.0（公共领域贡献声明）。
- 便利店、超市、影院与健身房的外观或道具复用 [Grab3D](https://grab3d.com/)、[Quaternius](https://quaternius.com/) 和 [3DAssets.dev](https://3dassets.dev/) 的 CC0 模型。
- 安装包中的 `assets/town-map.svg` 是陪伴小镇的滨河布局总图，随插件分发。
- 安装包中的 `assets/audio/quiet-village-4.ogg` 是 HoliznaCC0 的 [Quiet Village 4](https://freemusicarchive.org/music/holiznacc0/gamer-soundtrack-quiet-towns/quiet-village-4/)，采用 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)。分发版降低编码体积并裁去了曲尾的近静音。
- 安装包中的 `assets/banner.png` 由用户提供，用作详情页横幅。横幅随插件分发，独立复用遵循素材权利人的授权。
- 安装包中的 `assets/icon.png` 使用内置图像生成，作为详情页、侧栏和插件市场的透明底图标。
- 安装包中的 `assets/staff-portraits/` 包含内置图像生成的八张原创镇民头像和四种岗位角标，参考用户插画的日系笔触和用色。
- 插件源码和文档使用本目录的 [MIT 许可证](./LICENSE)。
- 插件使用 Three.js（三维渲染库），许可见安装包中的 `vendor/THREE-LICENSE.txt`。场景使用 Meshopt 几何压缩，随包许可见 `vendor/MESHOPTIMIZER-LICENSE.txt`。

## 图标生成提示词

```text
Use case: logo-brand. Make a single square transparent PNG app icon for 陪伴小镇, a cozy miniature 3D town. One compact isometric clay diorama on a small cream sidewalk tile, with a warm cream little house, a sage-green striped café awning and one rounded green tree. Matte materials, large clean shapes, soft daylight, a muted apricot, cream and sage palette, and an unmistakable silhouette at 32 pixels. Center the object, fill about 84% of a square with clear transparent margins. Use true alpha transparency beyond the little tile. No lettering, border, badge, surrounding backdrop, detached cast shadow or watermark.
```
