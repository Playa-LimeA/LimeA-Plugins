// Bind artwork by town resident ID so portraits stay the same across shifts and
// languages. People in the same scene use different base portraits.
const portraits = {
  'lin-xi': ['01', 'apron'],
  'zhou-yu': ['04', 'apron'],
  'xu-mai': ['07', 'apron'],
  'tao-he': ['06', 'apron'],
  'su-kai': ['02', 'counter'],
  'fang-ning': ['05', 'counter'],
  'ye-qing': ['07', 'counter'],
  'chen-man': ['08', 'counter'],
  'bai-zhi': ['03', 'garden'],
  'wen-zhi': ['05', 'garden'],
  'tang-guo': ['01', 'garden'],
  'qiao-an': ['06', 'garden'],
  'shi-fan': ['02', 'counter'],
  'wen-le': ['03', 'counter'],
  'shen-ying': ['05', 'counter'],
  'gu-chuan': ['04', 'counter'],
  'lu-yao': ['07', 'counter'],
  'sang-ning': ['01', 'counter'],
  'xu-chen': ['06', 'counter'],
  'meng-he': ['07', 'counter'],
  'jiang-ye': ['04', 'counter'],
  'lu-yan': ['08', 'counter'],
  'xia-yu': ['05', 'counter'],
  'he-mi': ['03', 'apron'],
  'liang-yuan': ['08', 'apron'],
  'cheng-zhou': ['02', 'chef'],
  'luo-rong': ['05', 'chef'],
  'liu-qing': ['07', 'counter'],
  'yu-cheng': ['06', 'counter'],
  'song-he': ['03', 'counter'],
  'yu-an': ['02', 'counter'],
  'zhong-ning': ['01', 'counter'],
  'luo-tian': ['04', 'counter'],
  'jian-shu': ['05', 'counter'],
  'wen-xia': ['03', 'counter'],
  'he-song': ['02', 'counter'],
  'xiang-qing': ['07', 'counter'],
};

export function staffPortrait(characterId, resourceBase) {
  const prefix = 'town-staff:';
  if (!characterId.startsWith(prefix)) return undefined;
  const id = characterId.slice(prefix.length);
  if (!Object.hasOwn(portraits, id)) return undefined;
  const [portrait, accessory] = portraits[id];
  return {
    avatar: new URL('assets/staff-portraits/' + portrait + '.webp', resourceBase).href,
    accessory: new URL('assets/staff-portraits/' + accessory + '.webp', resourceBase).href,
  };
}
