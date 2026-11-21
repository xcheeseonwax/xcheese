import { describe, expect, it } from "vitest";
import { buildRedeemAction, XCHEESE_CONFIG } from "../lib/xcheese";
import { TOKEN_REGISTRY } from "../lib/tokenRegistry";

describe("xCHEESE token contract account", () => {
  it("uses x.cheese in the shared configuration and token registry", () => {
    expect(XCHEESE_CONFIG.tokenContract).toBe("x.cheese");
    expect(TOKEN_REGISTRY.XCHEESE.contract).toBe("x.cheese");
  });

  it("sends redeem transfers to x.cheese", () => {
    const action = buildRedeemAction("tester.wam", 1);

    expect(action.account).toBe("x.cheese");
    expect(action.data).toMatchObject({
      from: "tester.wam",
      to: "xcheeseliqst",
      quantity: "1.0000 XCHEESE",
      memo: "redeem",
    });
  });
});
