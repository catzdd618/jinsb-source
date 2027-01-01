// WeType Probe v7 - read-only. group.com.tencent.xin is WeChat's shared
// group, not keyboard settings. Watch every suite/group the app opens and
// diff candidate folders (own data + group prefs/mmkv) across a toggle.

const seen = new Set();
function once(tag, msg) { if (!seen.has(tag)) { seen.add(tag); log("WETYPE-WATCH " + msg); } }

hook("NSUserDefaults", "initWithSuiteName:", (self, orig, name) => {
  once("suite:" + name, "suite " + String(name));
  return orig(name);
});
hook("NSFileManager", "containerURLForSecurityApplicationGroupIdentifier:", (self, orig, gid) => {
  const url = orig(gid);
  once("group:" + gid, "group " + String(gid) + " -> " + (url ? String(url.path()) : "nil"));
  return url;
});

const fm = cls("NSFileManager").defaultManager();
const lib = String(fm.URLsForDirectory_inDomains_(5, 1)[0].path());
const groupUrl = fm.containerURLForSecurityApplicationGroupIdentifier_("group.com.tencent.xin");
const group = groupUrl ? String(groupUrl.path()) : null;
const ROOTS = [lib + "/Preferences", lib + "/data", lib + "/WBKVLite",
  lib + "/Application Support/com.tencent.wetype"];
if (group) ROOTS.push(group + "/Library/Preferences", group + "/mmkv");

let snapshot = null;
function scan() {
  const map = {};
  for (const root of ROOTS) {
    const en = fm.enumeratorAtPath_(root);
    if (!en) continue;
    let name;
    while ((name = en.nextObject())) {
      const s = String(name);
      if (s.split("/").length > 4) { en.skipDescendants(); continue; }
      const path = root + "/" + s;
      const attrs = fm.attributesOfItemAtPath_error_(path, null);
      if (!attrs || attrs["NSFileSize"] === undefined || attrs["NSFileSize"] === null) continue;
      map[path] = attrs["NSFileSize"] + "@" + String(attrs["NSFileModificationDate"]);
    }
  }
  return map;
}
function take() {
  snapshot = scan();
  log("WETYPE-WATCH snapshot " + Object.keys(snapshot).length + " files. Toggle a voice option, then flip this tweak's switch.");
}
function diff() {
  if (!snapshot) { take(); return; }
  const now = scan();
  let n = 0;
  for (const p in now) if (snapshot[p] !== now[p]) {
    n++; log("WETYPE-WATCH changed " + p.replace(lib, "Library").replace(group, "GroupXin") +
      " : " + (snapshot[p] || "new") + " -> " + now[p]);
  }
  for (const p in snapshot) if (!(p in now)) { n++; log("WETYPE-WATCH deleted " + p); }
  if (!n) log("WETYPE-WATCH no file changed");
  snapshot = now;
}
take();
onPrefs(diff);
log("WETYPE-WATCH v7 armed");
