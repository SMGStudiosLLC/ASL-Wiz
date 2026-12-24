"""Build Sill Display and Sill Text from Wix Madefor (SIL OFL 1.1).

What changes from the originals:
  1. A Light end (300), extrapolated from the 400 and 800 masters.
  2. Fixed-width digits behind the standard `tnum` feature, so timers and prices hold still.
  3. New family names, as good manners when shipping a modified open font.

Usage: python tools/build_fonts.py <folder with WixMadeforDisplay.ttf and WixMadeforText.ttf>
"""
import copy, io, os, sys
from fontTools.ttLib import TTFont, newTable
from fontTools.varLib import instancer, build as varbuild
from fontTools.varLib import builder as varLib_builder
from fontTools.designspaceLib import DesignSpaceDocument, SourceDescriptor, AxisDescriptor, InstanceDescriptor
from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.ttLib.tables import otTables as ot
from fontTools import subset

OUT = os.path.join(os.path.dirname(__file__), "..", "fonts")
DIGITS = "zero one two three four five six seven eight nine".split()
LIGHT, REG, BOLD = 300, 400, 800

def static(path, wght):
    f = TTFont(path)
    return instancer.instantiateVariableFont(f, {"wght": wght}, inplace=False, overlap=instancer.OverlapMode.KEEP_AND_DONT_SET_FLAGS)

def lerp(a, b, t):
    return round(a + (b - a) * t)

def walk_gpos(a, b, t, seen=None):
    """Move every kerning value and anchor in `a` toward (or past) `b` by t."""
    seen = seen if seen is not None else set()
    if id(a) in seen: return
    seen.add(id(a))
    if isinstance(a, list):
        assert len(a) == len(b)
        for x, y in zip(a, b): walk_gpos(x, y, t, seen)
        return
    if isinstance(a, dict):
        for k in a: walk_gpos(a[k], b[k], t, seen)
        return
    if not hasattr(a, "__dict__"): return
    name = type(a).__name__
    for k, v in list(vars(a).items()):
        w = getattr(b, k, None)
        if isinstance(v, int) and ((name == "ValueRecord" and k in ("XPlacement","YPlacement","XAdvance","YAdvance")) or (name == "Anchor" and k in ("XCoordinate","YCoordinate"))):
            setattr(a, k, lerp(v, w, t))
        elif w is not None and not isinstance(v, (int, str, float, bytes)):
            walk_gpos(v, w, t, seen)

def extrapolate(a, b, t):
    """Return a font at a + (b - a) * t. t = -0.25 gives 300 from 400 and 800."""
    out = copy.deepcopy(a)
    ga, gb, go = a["glyf"], b["glyf"], out["glyf"]
    for n in a.getGlyphOrder():
        x, y, o = ga[n], gb[n], go[n]
        if x.isComposite():
            for i, c in enumerate(o.components):
                c.x, c.y = lerp(x.components[i].x, y.components[i].x, t), lerp(x.components[i].y, y.components[i].y, t)
        elif x.numberOfContours > 0:
            for i in range(len(x.coordinates)):
                o.coordinates[i] = (lerp(x.coordinates[i][0], y.coordinates[i][0], t), lerp(x.coordinates[i][1], y.coordinates[i][1], t))
        (aw, al), (bw, bl) = a["hmtx"][n], b["hmtx"][n]
        out["hmtx"][n] = (lerp(aw, bw, t), lerp(al, bl, t))
    for n in a.getGlyphOrder(): go[n].recalcBounds(go)
    if "GPOS" in a: walk_gpos(out["GPOS"].table, b["GPOS"].table, t)
    return out

def add_tabular(font, width):
    """Copy each digit to <digit>.tnum, centered on one shared advance."""
    glyf, hmtx, order = font["glyf"], font["hmtx"], font.getGlyphOrder()
    for d in DIGITS:
        new = d + ".tnum"
        g = copy.deepcopy(glyf[d]); aw, lsb = hmtx[d]
        dx = round((width - aw) / 2)
        if g.isComposite():
            for c in g.components: c.x += dx
        else:
            g.coordinates.translate((dx, 0))
        glyf[new] = g; hmtx[new] = (width, lsb + dx)
        g.recalcBounds(glyf)
    font.setGlyphOrder(list(dict.fromkeys(order + [d + ".tnum" for d in DIGITS])))
    font["maxp"].numGlyphs = len(font.getGlyphOrder())

def rename(font, family):
    ps = family.replace(" ", "")
    name = font["name"]
    keep = {0, 9, 11, 13, 14}
    name.names = [r for r in name.names if r.nameID in keep]
    for nid, s in {1: family, 2: "Regular", 3: f"1.0;TSS;{ps}", 4: family, 5: "Version 1.000", 6: f"{ps}-Regular", 16: family, 17: "Regular", 25: ps,
                   10: "Modified from Wix Madefor under the SIL Open Font License 1.1. Adds a Light end and fixed-width digits."}.items():
        name.setName(s, nid, 3, 1, 0x409)

def make(src, family, ps):
    reg, bold = static(src, REG), static(src, BOLD)
    light = extrapolate(reg, bold, (LIGHT - REG) / (BOLD - REG))
    paths = []
    for wt, f in ((LIGHT, light), (REG, reg), (BOLD, bold)):
        w = max(f["hmtx"][d][0] for d in DIGITS)
        w = round(w * 0.985)                       # a hair tighter than the widest digit reads as set, not spaced
        add_tabular(f, w)
        fea = "feature tnum {\n" + "\n".join(f"  sub {d} by {d}.tnum;" for d in DIGITS) + "\n} tnum;\n"
        # keep existing GSUB: append a lookup by hand
        gsub = f["GSUB"].table
        sub = ot.SingleSubst(); sub.mapping = {d: d + ".tnum" for d in DIGITS}
        lk = ot.Lookup(); lk.LookupType = 1; lk.LookupFlag = 0; lk.SubTable = [sub]; lk.SubTableCount = 1
        gsub.LookupList.Lookup.append(lk); gsub.LookupList.LookupCount += 1
        fr = ot.FeatureRecord(); fr.FeatureTag = "tnum"; fr.Feature = ot.Feature(); fr.Feature.FeatureParams = None
        fr.Feature.LookupListIndex = [gsub.LookupList.LookupCount - 1]; fr.Feature.LookupCount = 1
        recs = gsub.FeatureList.FeatureRecord; recs.append(fr); gsub.FeatureList.FeatureCount += 1
        idx = len(recs) - 1
        for s in gsub.ScriptList.ScriptRecord:
            for ls in [s.Script.DefaultLangSys] + [r.LangSys for r in s.Script.LangSysRecord]:
                if ls: ls.FeatureIndex.append(idx); ls.FeatureCount += 1
        for tag in ("DSIG", "STAT", "avar", "MVAR", "HVAR", "gasp_"):
            if tag in f: del f[tag]
        p = os.path.join(OUT, f"_{ps}-{wt}.ttf"); f.save(p); paths.append((wt, p))
    ds = DesignSpaceDocument()
    ax = AxisDescriptor(); ax.tag, ax.name, ax.minimum, ax.default, ax.maximum = "wght", "Weight", LIGHT, REG, BOLD
    ds.addAxis(ax)
    for wt, p in paths:
        s = SourceDescriptor(); s.path = p; s.location = {"Weight": wt}; s.familyName = family; s.styleName = str(wt)
        if wt == REG: s.copyInfo = True
        ds.addSource(s)
    for wt, nm in ((300,"Light"),(400,"Regular"),(500,"Medium"),(600,"SemiBold"),(700,"Bold"),(800,"ExtraBold")):
        i = InstanceDescriptor(); i.familyName, i.styleName, i.location = family, nm, {"Weight": wt}; i.postScriptFontName = f"{ps}-{nm}"
        ds.addInstance(i)
    vf, _, _ = varbuild(ds)
    rename(vf, family)
    for i, nm in enumerate(("Light","Regular","Medium","SemiBold","Bold","ExtraBold")):
        inst = vf["fvar"].instances[i]
        inst.subfamilyNameID = vf["name"].addName(nm, minNameID=256); inst.postscriptNameID = vf["name"].addName(f"{ps}-{nm}", minNameID=256)
    vf["fvar"].axes[0].axisNameID = vf["name"].addName("Weight", minNameID=256)
    ttf = os.path.join(OUT, f"{ps}.ttf"); vf.save(ttf)
    for _, p in paths: os.remove(p)
    # web: Latin, Latin Extended-A, punctuation, currency, arrows
    opt = subset.Options(); opt.flavor = "woff2"; opt.layout_features = ["*"]; opt.name_IDs = ["*"]; opt.notdef_outline = True
    f = subset.load_font(ttf, opt); sb = subset.Subsetter(opt)
    sb.populate(unicodes=[*range(0x20,0x7f), *range(0xa0,0x180), 0x2bc,0x2c6,0x2da,0x2dc, *range(0x2010,0x2040), 0x20ac,0x20a9,0x20b9,0x20ba,0x2122,0x2190,0x2191,0x2192,0x2193,0x2212,0x2248,0x2264,0x2265,0xd7,0xf7])
    sb.subset(f); subset.save_font(f, os.path.join(OUT, f"{ps}.woff2"), opt)
    print(family, os.path.getsize(ttf), os.path.getsize(os.path.join(OUT, f"{ps}.woff2")), {d: vf["hmtx"][d + ".tnum"][0] for d in DIGITS[:2]})

if __name__ == "__main__":
    src = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
    make(os.path.join(src, "WixMadeforDisplay.ttf"), "Sill Display", "SillDisplay")
    make(os.path.join(src, "WixMadeforText.ttf"), "Sill Text", "SillText")
