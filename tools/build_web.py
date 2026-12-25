"""Translates shader/glass.hlsl into docs/glass.js (WebGL 2), which the website and examples/web.html use.

Needs glslangValidator and spirv-cross on the PATH (both come with the Vulkan SDK).
Run it from anywhere:  python tools/build_web.py
"""
import pathlib, re, subprocess, tempfile

root = pathlib.Path(__file__).resolve().parent.parent
with tempfile.TemporaryDirectory() as tmp:
    spv, frag = f"{tmp}/glass.spv", f"{tmp}/glass.frag"
    subprocess.run(["glslangValidator", "-D", "-V", "-S", "frag", "-e", "PSMain", str(root / "shader/glass.hlsl"), "-o", spv], check=True, stdout=subprocess.DEVNULL)
    subprocess.run(["spirv-cross", spv, "--version", "300", "--es", "--output", frag], check=True)
    s = open(frag, encoding="utf-8").read()

s = s.replace("precision mediump float;", "precision highp float;")
s = re.sub(r"SPIRV_Cross_Combined(gSdf|gDesktop)gLinear", r"\1", s)
s = re.sub(r"(?m)^((?:highp )?(?:float|vec[234])) (_\d+);$", lambda m: f"const {m[1]} {m[2]} = {m[1].split()[-1]}(0.0);", s)   # values the compiler left open
block = re.search(r"\} (_\d+);", s)[1]
s = s.replace("gl_FragCoord", "fc")                        # WebGL counts rows from the bottom, Direct3D from the top
s = s.replace("void main()\n{\n", "void main()\n{\n    highp vec4 fc = vec4(gl_FragCoord.x, %s.uA.y - gl_FragCoord.y, 0.0, 1.0);\n" % block, 1)
assert "`" not in s and "${" not in s
(root / "docs/glass.js").write_text("// Made from shader/glass.hlsl by tools/build_web.py (glslang + SPIRV-Cross). MIT licence, see LICENSE.\nwindow.GLASS_GLSL = `" + s + "`;\n", encoding="utf-8")
print("docs/glass.js written")
