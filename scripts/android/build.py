"""Build the two standalone portfolio downloads using the Android SDK and a local signing key."""
from hashlib import sha256
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
OUT = ROOT / "downloads"
SDK = Path(os.environ["ANDROID_HOME"])
JDK = Path(os.environ["JAVA_HOME"]) / "bin"
TOOLS = SDK / "build-tools" / "36.0.0"
ANDROID = SDK / "platforms" / "android-36" / "android.jar"
KEY = Path(os.environ["PORTFOLIO_APK_KEYSTORE"]).resolve()
if KEY.is_relative_to(ROOT) or not KEY.is_file() or not os.environ.get("PORTFOLIO_APK_PASSWORD"):
    raise SystemExit("Set the signing key path outside the repository and provide its password.")
EXE = ".exe" if os.name == "nt" else ""
JAVA = JDK / ("java" + EXE)
AAPT = TOOLS / ("aapt2" + EXE)
SIGNER = (JAVA, "-jar", TOOLS / "lib/apksigner.jar")
APPS = [
    ("RepCounter", "RepCounter", "RepCounter", "img/heart.png", [
        "index.html", "settings.html", "style.css", "light-theme.css", "audio/click.mp3",
        "img/back.png", "img/heart.png", "img/settings.png", "scripts/script.js",
        "scripts/lockButton.js", "scripts/storage.js", "scripts/theme.js"]),
    ("GemCalculator", "Gem Calculator", "gemCalculator", "img/gem.png", [
        "index.html", "style.css", "script.js", "img/gem.png"]),
]


def run(*args, sensitive=False):
    env = os.environ.copy()
    if not sensitive:
        env.pop("PORTFOLIO_APK_PASSWORD", None)
    subprocess.run([str(s) for s in args], check=True, env=env)


def compile_activity(temp):
    classes, dex = temp / "classes", temp / "dex"
    classes.mkdir()
    dex.mkdir()
    run(JDK / ("javac" + EXE), "--release", "8", "-encoding", "UTF-8", "-g:none",
        "-cp", ANDROID, "-d", classes, HERE / "PortfolioActivity.java")
    run(JAVA, "-cp", TOOLS / "lib/d8.jar", "com.android.tools.r8.D8", "--release",
        "--min-api", "26", "--lib", ANDROID, "--output", dex, *sorted(classes.rglob("*.class")))
    return dex / "classes.dex"


def build(temp, dex, name, label, archive, icon, paths):
    source = ROOT / "archiv" / archive
    work = temp / name
    work.mkdir()
    xml = (HERE / "AndroidManifest.xml").read_text(encoding="utf-8")
    manifest = work / "AndroidManifest.xml"
    manifest.write_text(xml.replace("APP_ID", name.lower()).replace("APP_LABEL", label), encoding="utf-8")
    res = work / "res"
    (res / "mipmap-anydpi-v26").mkdir(parents=True)
    (res / "drawable-nodpi").mkdir()
    # The archived gem.png is a WebP image despite the extension.
    ext = "webp" if (source / icon).read_bytes()[:4] == b"RIFF" else "png"
    shutil.copyfile(source / icon, res / "drawable-nodpi" / ("symbol." + ext))
    (res / "mipmap-anydpi-v26/launcher.xml").write_text(
        '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">'
        '<background android:drawable="@android:color/white"/>'
        '<foreground><inset android:drawable="@drawable/symbol" android:inset="21%"/></foreground>'
        '</adaptive-icon>', encoding="utf-8")
    assets = work / "assets"
    for filename in paths:
        dst = assets / "app" / filename
        dst.parent.mkdir(exist_ok=True, parents=True)
        shutil.copyfile(source / filename, dst)
    compiled, raw, aligned = (work / f for f in ("resources.zip", "raw.apk", "aligned.apk"))
    run(AAPT, "compile", "--dir", res, "-o", compiled)
    run(AAPT, "link", "-I", ANDROID, "--manifest", manifest, "-A", assets,
        "-o", raw, compiled)
    with ZipFile(raw, "a") as apk:
        apk.writestr(ZipInfo("classes.dex"), dex.read_bytes(), compress_type=ZIP_DEFLATED)
    run(TOOLS / ("zipalign" + EXE), "-p", "4", raw, aligned)
    signed = work / (name + ".apk")
    run(*SIGNER, "sign", "--ks", KEY, "--ks-key-alias", "portfolio",
        "--ks-pass", "env:PORTFOLIO_APK_PASSWORD", "--v4-signing-enabled", "false",
        "--out", signed, aligned, sensitive=True)
    run(*SIGNER, "verify", "--verbose", "--print-certs", signed)
    run(TOOLS / ("zipalign" + EXE), "-c", "4", signed)
    with ZipFile(signed) as apk:
        if apk.testzip() or any(apk.read("assets/app/" + f) != (source / f).read_bytes() for f in paths):
            raise SystemExit("Unexpected packaged content")
    return signed


with TemporaryDirectory(prefix="portfolio-android-") as workdir:
    temp = Path(workdir)
    dex = compile_activity(temp)
    apps = [build(temp, dex, *app) for app in APPS]
    OUT.mkdir(exist_ok=True)
    sums = []
    for app in apps:
        shutil.copyfile(app, OUT / app.name)
        sums.append(f"{sha256(app.read_bytes()).hexdigest()}  {app.name}\n")
    (OUT / "SHA256SUMS.txt").write_bytes("".join(sums).encode("ascii"))
    print("".join(sums), end="")
