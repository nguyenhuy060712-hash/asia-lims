import { describe, expect, it } from "vitest";
import { parseVN, vnNumberProblem } from "../src/lib/vn-number";

describe("Đọc số kiểu Việt Nam", () => {
  it("số thường", () => {
    expect(parseVN("78,96")).toBe(78.96);
    expect(parseVN("78.96")).toBe(78.96);
    expect(parseVN(" 1466 ")).toBe(1466);
    expect(parseVN("-0,5")).toBe(-0.5);
    expect(parseVN("0.125")).toBe(0.125);
    expect(parseVN("")).toBeNull();
  });
  it("có phân cách nghìn", () => {
    expect(parseVN("1.466,25")).toBe(1466.25);
    expect(parseVN("1,466.25")).toBe(1466.25);
    expect(parseVN("12.345.678")).toBe(12345678);
    expect(parseVN("1.234.567,8")).toBe(1234567.8);
  });
  it("mơ hồ hoặc sai → không đoán", () => {
    expect(parseVN("4.710")).toBeNaN();
    expect(vnNumberProblem("4.710")).toMatch(/4710.*4,710/);
    expect(parseVN("1,2,3")).toBeNaN();
    expect(parseVN("12a")).toBeNaN();
    expect(parseVN("1.46,25")).toBeNaN();
  });
});
