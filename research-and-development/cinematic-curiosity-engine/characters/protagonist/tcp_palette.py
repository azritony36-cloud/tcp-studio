"""TCP brand palette (Brand Guidelines V1.0) + protagonist character colours (from src/page001/poc/Protagonist.tsx)."""

PALETTE = {
    "blue": "#2639ED",    # Electric Blue
    "yellow": "#F4FF52",  # Acid Yellow
    "paper": "#F8F5ED",   # Paper White
    "ink": "#171717",     # Ink Black
    "skin": "#F2C7A2", "skin_shadow": "#DDA47F", "hair": "#2B2233", "iris": "#6B4630",
}


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hexrgb(h):
    """Hex sRGB -> linear RGB tuple (Blender colour inputs are scene-linear)."""
    h = h.lstrip("#")
    return tuple(srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))
