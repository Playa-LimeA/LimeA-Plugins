import { Vector3 } from './vendor/three-town.mjs';

export function makeVisitor(viewport, fallbackName) {
  const marker = document.createElement('span');
  marker.className = 'town-role';
  marker.setAttribute('role', 'img');
  marker.hidden = true;

  const face = document.createElement('span');
  face.className = 'town-role-face';
  marker.append(face);
  viewport.append(marker);

  let displayName;
  let avatarSource;
  let description;
  let badge;

  function setCharacter({ name, avatar, accessory, selected, located, kind, caption }) {
    marker.classList.toggle('town-role-selected', selected);
    marker.classList.toggle('town-role-located', located);
    marker.classList.toggle('town-role-staff', kind === 'staff');
    const nextName = name?.trim() || fallbackName;
    const nextAvatar = avatar || null;
    const nextDescription = caption ? `${nextName} · ${caption}` : nextName;
    if (description !== nextDescription) {
      description = nextDescription;
      marker.setAttribute('aria-label', description);
      marker.title = description;
    }
    if (displayName === nextName && avatarSource === nextAvatar) return;
    displayName = nextName;
    avatarSource = nextAvatar;
    badge?.remove();
    badge = undefined;
    face.textContent = Array.from(displayName)[0];
    if (!avatarSource) return;

    const image = document.createElement('img');
    image.alt = '';
    image.draggable = false;
    image.hidden = true;
    image.addEventListener(
      'load',
      () => {
        if (image.parentNode !== face) return;
        image.hidden = false;
        if (!accessory) return;
        const icon = document.createElement('img');
        icon.className = 'town-role-accessory';
        icon.alt = '';
        icon.draggable = false;
        icon.hidden = true;
        icon.addEventListener('load', () => {
          icon.hidden = false;
        }, { once: true });
        badge = icon;
        icon.addEventListener('error', () => icon.remove(), { once: true });
        marker.append(icon);
        icon.src = accessory;
      },
      { once: true },
    );
    image.addEventListener('error', () => image.remove(), { once: true });
    face.append(image);
    image.src = avatarSource;
  }

  const position = new Vector3();
  const projected = new Vector3();

  return {
    position,
    setCharacter,
    hide() {
      marker.hidden = true;
    },
    project(camera) {
      projected.copy(position);
      projected.y += 0.12;
      projected.project(camera);
      return Math.abs(projected.x) <= 1 && Math.abs(projected.y) <= 1 && Math.abs(projected.z) <= 1
        ? projected
        : null;
    },
    show(x, y) {
      marker.hidden = false;
      marker.style.left = `${x}px`;
      marker.style.top = `${y}px`;
    },
    dispose() {
      marker.remove();
    },
  };
}
