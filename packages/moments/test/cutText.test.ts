import { describe, expect, it } from "vitest";
import { cutText } from "../src/generated/keyMomentsFusion.js";

describe("cutText", () => {
  it("does not end a cut on a virama or strip a mark off its letter", () => {
    const hindi =
      "अअअअअअ अब मैं इस बटन पर क्लिक करके सेटिंग्स खोलता हूँ और फिर हम नोटिफिकेशन वाले हिस्से में जाकर स्क्रीन रिकॉर्डिंग";
    expect(hindi.slice(0, 110).endsWith("्")).toBe(true);
    expect(cutText(hindi, 110).endsWith("रिकॉ")).toBe(true);
    expect(cutText("x की", 3)).toBe("x ");
    expect(cutText("கன்", 2)).toBe("க");
    expect(cutText("café!", 4)).toBe("caf");
  });

  it("does not split a surrogate pair and leaves short text alone", () => {
    expect(cutText("ab😀c", 3)).toBe("ab");
    expect(cutText("ab😀c", 4)).toBe("ab😀");
    expect(cutText("hello", 10)).toBe("hello");
    expect(cutText("hello world", 5)).toBe("hello");
  });
});
