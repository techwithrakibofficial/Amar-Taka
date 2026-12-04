#!/usr/bin/env python3
"""Generate Android launcher, splash and store icons for Amar Taka.

Source of truth: icons.zip at the repository root (uploaded by the project
owner). The script picks the highest-contrast candidate without baked-in text,
rebuilds the adaptive foreground inside a 66% safe zone, and writes every
Android density plus Play Store/splash assets.

Run from the repository root:  python3 scripts/generate_icons.py
Requires Pillow (already available in the Termux/CI image).
"""

from __future__ import annotations

import io
import math
import zipfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageStat

ROOT = Path(__file__).resolve().parent.parent
ZIP_PATH = ROOT / "icons.zip"
ANDROID_RES = ROOT / "android/app/src/main/res"
RESOURCES = ROOT / "resources"

CANDIDATES = ("amar_taka_icon.png", "amar_taka_icon_with_name.png")
FOREGROUND = "adaptive_foreground.png"
BACKGROUND = "adaptive_background.png"
FULL_ICON = "amar_taka_icon.png"

# Adaptive icons are 108dp with a 66dp circular safe zone.
SAFE_ZONE_RATIO = 66 / 108  # ≈ 0.611…, but the brief asks to scale to 66% of canvas.
ART_RATIO = 0.66

DENSITIES = {
    "mdpi": 1.0,
    "hdpi": 1.5,
    "xhdpi": 2.0,
    "xxhdpi": 3.0,
    "xxxhdpi": 4.0,
}

SPLASH_SIZES = {
    "drawable/splash.png": (480, 320),
    "drawable-land-mdpi/splash.png": (480, 320),
    "drawable-land-hdpi/splash.png": (800, 480),
    "drawable-land-xhdpi/splash.png": (1280, 720),
    "drawable-land-xxhdpi/splash.png": (1600, 960),
    "drawable-land-xxxhdpi/splash.png": (1920, 1280),
    "drawable-port-mdpi/splash.png": (320, 480),
    "drawable-port-hdpi/splash.png": (480, 800),
    "drawable-port-xhdpi/splash.png": (720, 1280),
    "drawable-port-xxhdpi/splash.png": (960, 1600),
    "drawable-port-xxxhdpi/splash.png": (1280, 1920),
}


def read_zip_image(name: str) -> Image.Image:
    with zipfile.ZipFile(ZIP_PATH) as archive:
        data = archive.read(name)
    return Image.open(io.BytesIO(data)).convert("RGBA")


def luminance_stats(image: Image.Image) -> dict[str, float]:
    gray = image.convert("RGB").convert("L")
    stats = ImageStat.Stat(gray)
    samples = sorted(gray.getdata())
    count = len(samples)
    low = samples[int(count * 0.05)]
    high = samples[min(count - 1, int(count * 0.95))]
    return {
        "mean": stats.mean[0],
        "stddev": stats.stddev[0],
        "p5": low,
        "p95": high,
        "contrast": (high + 5) / (low + 5),
    }


def pick_candidate() -> str:
    """Pick the highest-contrast candidate that has no baked-in wordmark."""
    scores: list[tuple[str, float]] = []
    print("Icon candidate analysis:")
    for name in CANDIDATES:
        image = read_zip_image(name)
        stats = luminance_stats(image)
        # A wordmark reduces legibility at 48dp; penalise very wide edge detail.
        edge = ImageStat.Stat(image.convert("L").filter(ImageFilter.FIND_EDGES)).mean[0]
        score = stats["contrast"] + stats["stddev"] / 100
        if name.endswith("_with_name.png"):
            score -= 0.35
        print(
            f"  • {name}: mean={stats['mean']:.1f} std={stats['stddev']:.1f} "
            f"p5={stats['p5']} p95={stats['p95']} contrast≈{stats['contrast']:.2f} "
            f"edge={edge:.2f} → score {score:.3f}"
        )
        scores.append((name, score))

    winner = max(scores, key=lambda item: item[1])[0]
    print(f"Selected: {winner}\n")
    return winner


def fit_on_canvas(
    art: Image.Image,
    canvas_size: int,
    ratio: float,
    *,
    silhouette: bool = False,
) -> Image.Image:
    """Crop transparent padding, scale the art to `ratio` of canvas, and centre."""
    alpha = art.getchannel("A")
    bbox = alpha.point(lambda value: 255 if value > 8 else 0).getbbox()
    if bbox is None:
        raise ValueError("Foreground has no visible pixels")
    cropped = art.crop(bbox)

    if silhouette:
        mask = cropped.getchannel("A").point(lambda value: 255 if value > 110 else 0)
        cropped = Image.new("RGBA", cropped.size, (255, 255, 255, 0))
        cropped.putalpha(mask)

    target = max(1, round(canvas_size * ratio))
    scale = target / max(cropped.width, cropped.height)
    new_size = (
        max(1, round(cropped.width * scale)),
        max(1, round(cropped.height * scale)),
    )
    resized = cropped.resize(new_size, Image.LANCZOS)

    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    offset = ((canvas_size - resized.width) // 2, (canvas_size - resized.height) // 2)
    canvas.alpha_composite(resized, offset)
    return canvas


def circle_mask(size: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size - 1, size - 1), fill=255)
    return mask


def add_round_corners(image: Image.Image, radius_ratio: float = 0.225) -> Image.Image:
    size = image.width
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    radius = int(size * radius_ratio)
    draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=radius, fill=255)
    output = Image.new("RGBA", image.size, (0, 0, 0, 0))
    output.paste(image, (0, 0), mask)
    return output


def make_splash(icon: Image.Image, size: tuple[int, int]) -> Image.Image:
    width, height = size
    canvas = Image.new("RGB", size, "#05071A")
    draw = ImageDraw.Draw(canvas)

    # Subtle vertical gradient for depth.
    for y in range(height):
        t = y / max(1, height - 1)
        r = int(5 + 8 * t)
        g = int(7 + 9 * t)
        b = int(26 + 20 * t)
        draw.line((0, y, width, y), fill=(r, g, b))

    glow = Image.new("RGBA", size, (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    radius = int(min(size) * 0.48)
    cx, cy = width // 2, height // 2
    for step in range(10, 0, -1):
        alpha = int(4 + (10 - step) * 3)
        rr = int(radius * step / 10)
        glow_draw.ellipse(
            (cx - rr, cy - rr, cx + rr, cy + rr),
            fill=(75, 227, 176, alpha),
        )
    canvas = Image.alpha_composite(canvas.convert("RGBA"), glow.filter(ImageFilter.GaussianBlur(48)))

    target = int(min(size) * 0.34)
    scaled = icon.resize((target, target), Image.LANCZOS)
    canvas.alpha_composite(scaled, (cx - target // 2, cy - target // 2))
    return canvas.convert("RGB")


def main() -> None:
    winner = pick_candidate()

    foreground = read_zip_image(FOREGROUND)
    background = read_zip_image(BACKGROUND)
    full_icon = read_zip_image(winner)

    RESOURCES.mkdir(exist_ok=True)
    full_icon.resize((1024, 1024), Image.LANCZOS).save(RESOURCES / "icon.png")
    fit_on_canvas(foreground, 1024, ART_RATIO).save(RESOURCES / "icon-foreground.png")
    background.resize((1024, 1024), Image.LANCZOS).save(RESOURCES / "icon-background.png")
    fit_on_canvas(foreground, 1024, ART_RATIO, silhouette=True).save(
        RESOURCES / "icon-monochrome.png"
    )
    make_splash(full_icon, (2732, 2732)).save(RESOURCES / "splash.png")
    full_icon.resize((512, 512), Image.LANCZOS).save(RESOURCES / "playstore-512.png")

    for density, scale in DENSITIES.items():
        folder = ANDROID_RES / f"mipmap-{density}"
        folder.mkdir(parents=True, exist_ok=True)

        legacy_size = round(48 * scale)
        legacy = full_icon.resize((legacy_size, legacy_size), Image.LANCZOS)
        add_round_corners(legacy).save(folder / "ic_launcher.png")
        legacy_round = legacy.copy()
        legacy_round.putalpha(circle_mask(legacy_size))
        legacy_round.save(folder / "ic_launcher_round.png")

        layer_size = round(108 * scale)
        fit_on_canvas(foreground, layer_size, ART_RATIO).save(
            folder / "ic_launcher_foreground.png"
        )
        background.resize((layer_size, layer_size), Image.LANCZOS).save(
            folder / "ic_launcher_background.png"
        )
        fit_on_canvas(foreground, layer_size, ART_RATIO, silhouette=True).save(
            folder / "ic_launcher_monochrome.png"
        )

        # Verify the 66% safe-zone contract after generation.
        alpha = Image.open(folder / "ic_launcher_foreground.png").getchannel("A")
        bbox = alpha.getbbox()
        if bbox:
            max_extent = max(bbox[2] - bbox[0], bbox[3] - bbox[1])
            assert max_extent <= math.ceil(layer_size * ART_RATIO) + 1, (
                density,
                max_extent,
                layer_size,
            )

    adaptive = """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />
</adaptive-icon>
"""
    adaptive_dir = ANDROID_RES / "mipmap-anydpi-v26"
    adaptive_dir.mkdir(parents=True, exist_ok=True)
    (adaptive_dir / "ic_launcher.xml").write_text(adaptive, encoding="utf-8")
    (adaptive_dir / "ic_launcher_round.xml").write_text(adaptive, encoding="utf-8")

    for relative, size in SPLASH_SIZES.items():
        target = ANDROID_RES / relative
        target.parent.mkdir(parents=True, exist_ok=True)
        make_splash(full_icon, size).save(target)

    print("Generated adaptive layers, legacy icons, splash screens and store art.")
    print(f"Safe-zone ratio: {ART_RATIO:.0%} of the 108dp adaptive canvas.")


if __name__ == "__main__":
    main()
