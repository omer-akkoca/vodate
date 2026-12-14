import { hexAlpha, hexToRgbChannels, paletteToCssVars } from "./cssVars";
import { colors } from "./tokens";

describe("hexToRgbChannels", () => {
  it("converts 6- and 8-digit hex, dropping alpha", () => {
    expect(hexToRgbChannels("#0088FF")).toBe("0 136 255");
    expect(hexToRgbChannels("#3C3C4349")).toBe("60 60 67");
  });

  it("throws on invalid hex", () => {
    expect(() => hexToRgbChannels("#FFF")).toThrow("Invalid hex color");
  });
});

describe("hexAlpha", () => {
  it("reads the alpha byte as 0–1", () => {
    expect(hexAlpha("#3C3C4349")).toBe(0.29);
    expect(hexAlpha("#54545899")).toBe(0.6);
  });

  it("returns 1 without an alpha byte", () => {
    expect(hexAlpha("#FFFFFF")).toBe(1);
  });
});

describe("paletteToCssVars", () => {
  it("emits channel and alpha vars per token", () => {
    const vars = paletteToCssVars(colors.dark);
    expect(vars["--color-separator"]).toBe("84 84 88");
    expect(vars["--color-separator-alpha"]).toBe("0.6");
    expect(vars["--color-background-alpha"]).toBe("1");
  });
});
