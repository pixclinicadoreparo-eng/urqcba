import { describe, expect, it } from "vitest";
import { BUSINESS, toArgWhatsapp, whatsappLink } from "@/lib/business";
import { buildOrderMessage, cartTotal } from "@/lib/cart";
import { formatARS } from "@/lib/format";
import { clientBalance, orderBalance, quoteTotal } from "@/lib/repair";

describe("Urquiza Tech business rules", () => {
  it("sends WhatsApp orders to the shop number 351 541-5397", () => {
    expect(BUSINESS.whatsapp).toBe("5493515415397");
    expect(whatsappLink("hola")).toBe("https://wa.me/5493515415397?text=hola");
  });

  it("normalizes customer phones to WhatsApp format", () => {
    expect(toArgWhatsapp("351 541-5397")).toBe("5493515415397");
    expect(toArgWhatsapp("0351 15 541-5397")).toBe("5493515415397");
    expect(toArgWhatsapp("+54 9 351 541 5397")).toBe("5493515415397");
  });

  it("totals the shop cart and puts the total in the WhatsApp order", () => {
    const items = [
      { id: "a", name: "Cargador", price: 12500, qty: 2 },
      { id: "b", name: "Cable", price: 4500, qty: 1 },
    ];
    expect(cartTotal(items)).toBe(29500);
    expect(buildOrderMessage(items)).toContain(`Total: ${formatARS(29500)}`);
  });

  it("totals quote items as quantity times price", () => {
    expect(
      quoteTotal([
        { description: "Pantalla", qty: 1, price: 45000 },
        { description: "Mano de obra", qty: 2, price: 8000 },
      ]),
    ).toBe(61000);
  });

  it("subtracts the deposit from the order cost and never goes negative", () => {
    expect(orderBalance({ final_cost: 50000, estimated_cost: 40000, deposit: 10000 })).toBe(40000);
    expect(orderBalance({ final_cost: null, estimated_cost: 40000, deposit: 10000 })).toBe(30000);
    expect(orderBalance({ final_cost: 5000, estimated_cost: null, deposit: 10000 })).toBe(0);
  });

  it("shows the customer a saldo only once the final price is confirmed", () => {
    expect(clientBalance({ final_cost: 96200, deposit: 65500 })).toBe(30700);
    expect(clientBalance({ final_cost: 96200, deposit: 0 })).toBe(96200);
    expect(clientBalance({ final_cost: 20000, deposit: 25000 })).toBe(0);
    expect(clientBalance({ final_cost: null, deposit: 65500 })).toBeNull();
  });
});
