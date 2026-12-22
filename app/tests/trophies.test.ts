import { describe, expect, it } from "vitest";
import { parseTrophies } from "../server/trophies";
import { parseDoubloonPage } from "../server/doubloons";

describe("trophy page reader", () => {
  it("reads names from titles, alts or file names, once each", () => {
    const html = `<table><tr>
      <td><img src="/yoweb/images/trophy/Trophy-Ultimate_Bilger.png" title="Ultimate Bilger"></td>
      <td><img src="/images/trophies/Trophy-Seal_of_Bilge.png"></td>
      <td><img src="/yoweb/images/trophy/x.png" alt="Ultimate Bilger"></td>
      <td><img src="/yoweb/images/sailing.png" alt="Sailing"></td></tr></table>`;
    expect(parseTrophies(html)).toEqual(["Ultimate Bilger", "Seal of Bilge"]);
  });
});

describe("doubloon page reader", () => {
  it("finds buy and sell prices in table rows", () => {
    const html = `<table><tr><th>Type</th><th>Price</th></tr>
      <tr><td>Buy offer</td><td>2,905</td><td>1,000 dubs</td></tr>
      <tr><td>Sell offer</td><td>3,007</td></tr></table>`;
    expect(parseDoubloonPage(html)).toEqual({ buy: 2905, sell: 3007 });
  });
});
