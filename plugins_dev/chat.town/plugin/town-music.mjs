const MUSIC_VOLUME = 0.14;

export function createTownMusic(resourceBase, onChange) {
  const track = new URL('assets/audio/quiet-village-4.ogg', resourceBase);
  const lifetime = new AbortController();
  let enabled = false;
  let visible = false;
  let loading = false;
  let audio;
  let objectUrl;
  let playing;

  function release() {
    playing = undefined;
    audio?.pause();
    audio?.removeAttribute('src');
    audio?.load();
    audio = undefined;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = undefined;
  }

  function failed() {
    release();
    if (!enabled || lifetime.signal.aborted) return;
    enabled = false;
    onChange(false, true);
  }

  async function load() {
    loading = true;
    try {
      const response = await fetch(track, { signal: lifetime.signal });
      if (!response.ok) throw new Error(`Town music could not load (${response.status})`);
      const blob = await response.blob();
      if (lifetime.signal.aborted) return;
      objectUrl = URL.createObjectURL(blob);
      audio = new Audio();
      audio.loop = true;
      audio.volume = MUSIC_VOLUME;
      audio.src = objectUrl;
    } catch {
      failed();
    } finally {
      loading = false;
    }
    sync();
  }

  function sync() {
    if (!enabled || !visible || lifetime.signal.aborted) {
      playing = undefined;
      audio?.pause();
      return;
    }
    if (!audio) {
      if (!loading) void load();
      return;
    }
    if (playing || !audio.paused) return;
    const request = audio.play();
    playing = request;
    void request.then(
      () => {
        if (playing === request) playing = undefined;
      },
      () => {
        if (playing === request) failed();
      },
    );
  }

  return {
    toggle() {
      enabled = !enabled;
      onChange(enabled, false);
      sync();
    },
    setVisible(next) {
      visible = next;
      sync();
    },
    dispose() {
      lifetime.abort();
      release();
    },
  };
}
