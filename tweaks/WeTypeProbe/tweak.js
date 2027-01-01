// WeType Probe v5 - read-only file-change watcher. Settings writes do not go
// through NSUserDefaults on the main thread, so snapshot candidate folders,
// let the user toggle a voice option, then diff on the pref toggle.

const fm = cls("NSFileManager").defaultManager();
const lib = String(fm.URLsForDirectory_inDomains_(5, 1)[0].path());
const ROOTS = [lib + "/Preferences", lib + "/data", lib + "/WBKVLite",
  lib + "/Application Support/com.tencent.wetype", lib + "/KeyboardPrivate"];

let snapshot = null;

function scan() {
  const map = {};
  for (const root of ROOTS) {
    const en = fm.enumeratorAtPath_(root);
    if (!en) continue;
    let name;
    while ((name = en.nextObject())) {
      const rel = root + "/" + String(name);
      if (String(name).split("/").length > 4) { en.skipDescendants(); continue; }
      const attrs = fm.attributesOfItemAtPath_error_(rel, null);
      if (!attrs) continue;
      const size = attrs["NSFileSize"];
      const mtime = attrs["NSFileModificationDate"];
      if (size !== undefined && size !== null)
        map[rel] = size + "@" + (mtime ? String(mtime) : "?");
    }
  }
  return map;
}

function takeSnapshot() {
  snapshot = scan();
  log("WETYPE-DIFF snapshot taken: " + Object.keys(snapshot).length + " files. Now toggle a voice option, then toggle this tweak's switch in jinsb.");
}

function diff() {
  if (!snapshot) { takeSnapshot(); return; }
  const now = scan();
  let changed = 0;
  for (const path in now) {
    if (snapshot[path] !== now[path]) {
      changed++;
      log("WETYPE-DIFF changed " + path.replace(lib, "Library") + " : " +
        (snapshot[path] || "new") + " -> " + now[path]);
    }
  }
  for (const path in snapshot)
    if (!(path in now)) { changed++; log("WETYPE-DIFF deleted " + path.replace(lib, "Library")); }
  if (!changed) log("WETYPE-DIFF no file changed in watched folders");
  snapshot = now;
}

takeSnapshot();
onPrefs(diff);
